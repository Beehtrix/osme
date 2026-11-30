// SPDX-License-Identifier: LGPL-3.0-or-later
using Microsoft.Extensions.Logging;

namespace Osme.Core.Access;

/// <summary>Who does something to accounts, roles or settings.</summary>
public sealed record Actor(Guid Id, string Username);

/// <summary>
/// Access events go to the log of the server until the change log exists (change 0-2-1,
/// decision 11). Never a password nor a token; and of a failed sign-in, the username only when
/// it is an account: what somebody typed by mistake in that field stays out.
/// </summary>
public sealed class AccessLog(ILogger logger)
{
    private const string Prefix = "Access: ";

    public void Info(string message, params object?[] values) => logger.LogInformation(Prefix + message, values);

    public void Warn(string message, params object?[] values) => logger.LogWarning(Prefix + message, values);

    /// <summary>For what stops the server, and for the one line nobody may miss: the temporary password of the system account.</summary>
    public void Critical(string message, params object?[] values) => logger.LogCritical(Prefix + message, values);
}
