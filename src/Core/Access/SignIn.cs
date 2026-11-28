// SPDX-License-Identifier: LGPL-3.0-or-later
using Npgsql;

namespace Osme.Core.Access;

/// <summary>A sign-in that worked.</summary>
public sealed record SignInResult(string Token, Guid UserAccountId, bool MustChangePassword);

/// <summary>Signing in with username and password, and the brake on repeated failures.</summary>
public sealed class SignIn(NpgsqlDataSource dataSource, Sessions sessions, TimeProvider clock, AccessLog? log = null)
{
    public const int MaxFailedAttempts = 5;
    public static readonly TimeSpan LockTime = TimeSpan.FromMinutes(15);

    /// <summary>First key of the advisory lock that puts the attempts on one username in line ("OSMU").</summary>
    public const int UsernameLock = 0x4F534D55;

    /// <summary>
    /// Null when the sign-in is refused. An unknown user, a wrong password, a deactivated account
    /// and a locked one get the same answer after the same work, so nothing tells them apart.
    /// </summary>
    /// <param name="from">Where the attempt comes from, for the log.</param>
    public async Task<SignInResult?> SignInAsync(
        string username, string password, string? from = null, CancellationToken cancel = default)
    {
        var now = clock.GetUtcNow();
        var address = from ?? "an unknown address";
        username = UsernameRules.Normalize(username);
        Guid id;
        bool mustChangePassword;
        string token;

        await using (var connection = await dataSource.OpenConnectionAsync(cancel))
        await using (var transaction = await connection.BeginTransactionAsync(cancel))
        {
            // Attempts on one username go one at a time whether the account exists or not: the row
            // lock below only exists for a real account, and that difference could be timed.
            await using (var line = new NpgsqlCommand(
                "SELECT pg_advisory_xact_lock($1, hashtext($2))", connection, transaction))
            {
                line.Parameters.AddWithValue(UsernameLock);
                line.Parameters.AddWithValue(username);
                await line.ExecuteNonQueryAsync(cancel);
            }

            string hash;
            bool isActive;
            int failedAttempts;
            DateTimeOffset? lockedUntil;

            // The row stays locked while the password is checked: parallel guesses cannot skip the count.
            await using (var find = new NpgsqlCommand("""
                SELECT id, password_hash, is_active, must_change_password, failed_attempts, locked_until
                FROM core.user_account WHERE username = $1 FOR UPDATE
                """, connection, transaction))
            {
                find.Parameters.AddWithValue(username);
                await using var reader = await find.ExecuteReaderAsync(cancel);
                if (!await reader.ReadAsync(cancel))
                {
                    PasswordHasher.VerifyAgainstNothing(password);
                    // Not the text that was typed: it may be a password in the wrong field.
                    log?.Warn("sign-in failed for unknown user from {Address}", address);
                    return null;
                }
                id = reader.GetGuid(0);
                hash = reader.GetString(1);
                isActive = reader.GetBoolean(2);
                mustChangePassword = reader.GetBoolean(3);
                failedAttempts = reader.GetInt32(4);
                lockedUntil = reader.IsDBNull(5) ? null : reader.GetFieldValue<DateTimeOffset>(5);
            }

            // Attempts on a deactivated or waiting account are refused without counting or extending the wait.
            if (!isActive || lockedUntil > now)
            {
                PasswordHasher.VerifyAgainstNothing(password);
                log?.Warn("sign-in failed for {Username} from {Address}", username, address);
                return null;
            }

            var (isRight, locked) = await VerifyCountingAsync(
                connection, transaction, id, hash, failedAttempts, lockedUntil, password, now, cancel);

            if (!isRight)
            {
                // Committed: a failure has to keep its count.
                await transaction.CommitAsync(cancel);
                log?.Warn("sign-in failed for {Username} from {Address}", username, address);
                if (locked) log?.Warn("account {Username} locked for {Minutes} minutes", username, (int)LockTime.TotalMinutes);
                return null;
            }

            // The session is born with the row still locked: whoever deactivates the account or
            // gives it a new password right after finds it and ends it.
            token = await sessions.CreateAsync(connection, transaction, id, cancel);
            await transaction.CommitAsync(cancel);
        }

        log?.Info("signed in {Username} from {Address}", username, address);
        return new SignInResult(token, id, mustChangePassword);
    }

    /// <summary>
    /// Checks a password against an account that is not waiting and keeps its count of failures:
    /// the fifth in a row starts the wait, a right one starts the count again. The caller holds
    /// the row locked and commits. Says too whether this failure started the wait.
    /// </summary>
    internal static async Task<(bool IsRight, bool Locked)> VerifyCountingAsync(
        NpgsqlConnection connection, NpgsqlTransaction transaction, Guid id, string hash,
        int failedAttempts, DateTimeOffset? lockedUntil, string password, DateTimeOffset now, CancellationToken cancel)
    {
        var isRight = PasswordHasher.Verify(password, hash);

        // Once a wait is over the count starts from zero.
        var failures = isRight ? 0 : (lockedUntil is null ? failedAttempts : 0) + 1;
        var locks = failures >= MaxFailedAttempts;

        await using var update = new NpgsqlCommand(
            "UPDATE core.user_account SET failed_attempts = $2, locked_until = $3 WHERE id = $1", connection, transaction);
        update.Parameters.AddWithValue(id);
        update.Parameters.AddWithValue(locks ? 0 : failures);
        update.Parameters.AddWithValue(locks ? now + LockTime : DBNull.Value);
        await update.ExecuteNonQueryAsync(cancel);
        return (isRight, locks);
    }
}
