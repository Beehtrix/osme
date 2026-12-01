// SPDX-License-Identifier: LGPL-3.0-or-later
using System.Text.Json;
using Osme.Core.Access;
using Osme.Core.Documents;

namespace Osme.Tests;

/// <summary>
/// Every creation and every change of a declared document leaves its row in the change log, in
/// the same transaction (specs/bitacora-de-cambios; change 0-3-1, decisions 15.2 and 15.3).
/// </summary>
public class ChangeLogTests
{
    private static readonly DocumentDescription Document = new("sample", "request", "Request",
    [
        new("subject", "Subject", FieldType.Text, Required: true),
        new("notes", "Notes", FieldType.LongText),
        new("kind", "Kind", FieldType.Option, Required: true, Options: [new("one", "One"), new("two", "Two")], Default: "one"),
        new("created_at", "Created", FieldType.Datetime, ReadOnly: true),
    ]);

    private sealed record Fixture(TestDatabase Database, DocumentStore Store, Author Author) : IAsyncDisposable
    {
        public static async Task<Fixture> CreateAsync()
        {
            var database = await TestDatabase.CreateAsync();
            await CoreSchema.EnsureAsync(database.DataSource);
            var store = new DocumentStore(database.DataSource);
            await store.EnsureStructureAsync(Document);
            var company = await database.ScalarAsync<Guid>(
                "INSERT INTO core.company (id, name, created_at, updated_at) VALUES (gen_random_uuid(), 'Acme', now(), now()) RETURNING id");
            return new Fixture(database, store, new Author(await database.AddAccountAsync("mlopez"), company));
        }

        public Task<Dictionary<string, object?>> InsertAsync(string subject, string? notes = null) =>
            Store.InsertAsync(Document, new Dictionary<string, string?> { ["subject"] = subject, ["notes"] = notes, ["kind"] = "one" }, Author);

        public Task<UpdateOutcome> UpdateAsync(Dictionary<string, object?> record, int version, Dictionary<string, string?>? changes) =>
            Store.UpdateAsync(Document, (Guid)record["id"]!, version, (_, _, _) => ValueTask.FromResult<IReadOnlyDictionary<string, string?>?>(changes),
                author: Author);

        /// <summary>The log as "action|who|company?|record|changes", oldest first.</summary>
        public async Task<string[]> LogAsync()
        {
            var rows = new List<string>();
            await using var command = Database.DataSource.CreateCommand("""
                SELECT l.action || '|' || u.username || '|' || (l.company_id IS NOT NULL) || '|' || l.record_id || '|' || l.changes::text
                FROM core.change_log l JOIN core.user_account u ON u.id = l.user_account_id
                WHERE l.document_key = 'sample.request' ORDER BY l.id
                """);
            await using var reader = await command.ExecuteReaderAsync();
            while (await reader.ReadAsync()) rows.Add(reader.GetString(0));
            return [.. rows];
        }

        public ValueTask DisposeAsync() => Database.DisposeAsync();
    }

    private static string Changes(params (string Field, string? Old, string? New)[] changes) =>
        // The same text PostgreSQL gives back for a jsonb value.
        "[" + string.Join(", ", changes.Select(c =>
            $"{{\"new\": {JsonSerializer.Serialize(c.New)}, \"old\": {JsonSerializer.Serialize(c.Old)}, \"field\": {JsonSerializer.Serialize(c.Field)}}}")) + "]";

    [Fact]
    public async Task A_creation_leaves_a_row_with_who_which_record_and_the_values_it_was_born_with()
    {
        await using var fixture = await Fixture.CreateAsync();

        var record = await fixture.InsertAsync("Printer down");

        Assert.Equal(
            [$"create|mlopez|true|{record["id"]}|{Changes(("subject", null, "Printer down"), ("kind", null, "one"))}"],
            await fixture.LogAsync());
        Assert.True(await fixture.Database.ScalarAsync<bool>(
            "SELECT l.occurred_at = r.created_at FROM core.change_log l JOIN sample.request r ON r.id = l.record_id"));
    }

    [Fact]
    public async Task A_change_of_two_fields_leaves_one_row_with_before_and_after_of_those_two_only()
    {
        await using var fixture = await Fixture.CreateAsync();
        var long1 = new string('a', 5000);
        var long2 = new string('b', 5000);
        var record = await fixture.InsertAsync("Printer down", long1);

        var outcome = await fixture.UpdateAsync(record, 1, new() { ["notes"] = long2, ["kind"] = "two", ["subject"] = "Printer down" });

        Assert.Equal(UpdateStatus.Done, outcome.Status);
        var log = await fixture.LogAsync();
        Assert.Equal(2, log.Length);
        // Long texts are kept whole, before and after.
        Assert.Equal($"update|mlopez|true|{record["id"]}|{Changes(("notes", long1, long2), ("kind", "one", "two"))}", log[1]);
    }

    [Fact]
    public async Task Emptying_a_field_is_logged_with_no_new_value()
    {
        await using var fixture = await Fixture.CreateAsync();
        var record = await fixture.InsertAsync("Printer down", "Tray 2");

        await fixture.UpdateAsync(record, 1, new() { ["notes"] = null });

        Assert.EndsWith(Changes(("notes", "Tray 2", null)), (await fixture.LogAsync())[1]);
    }

    [Fact]
    public async Task What_is_refused_stale_or_changes_nothing_leaves_no_row()
    {
        await using var fixture = await Fixture.CreateAsync();
        var record = await fixture.InsertAsync("Printer down");

        var refused = await fixture.UpdateAsync(record, 1, null);
        var stale = await fixture.UpdateAsync(record, 7, new() { ["subject"] = "Other" });
        var same = await fixture.UpdateAsync(record, 1, new() { ["subject"] = "Printer down" });
        var missing = await fixture.Store.UpdateAsync(
            Document, Guid.CreateVersion7(), 1, (_, _, _) => ValueTask.FromResult<IReadOnlyDictionary<string, string?>?>(new Dictionary<string, string?>()));

        Assert.Equal(
            [UpdateStatus.Refused, UpdateStatus.Conflict, UpdateStatus.Done, UpdateStatus.NotFound],
            [refused.Status, stale.Status, same.Status, missing.Status]);
        Assert.Single(await fixture.LogAsync());
        Assert.Equal(1, same.Record!["version"]);
    }

    [Fact]
    public async Task A_record_and_its_row_in_the_log_are_stored_together_or_not_at_all()
    {
        await using var fixture = await Fixture.CreateAsync();
        var record = await fixture.InsertAsync("Before");
        await fixture.Database.ScalarAsync<object>("ALTER TABLE core.change_log RENAME TO change_log_away");

        await Assert.ThrowsAsync<Npgsql.PostgresException>(() => fixture.InsertAsync("Never stored"));
        await Assert.ThrowsAsync<Npgsql.PostgresException>(() => fixture.UpdateAsync(record, 1, new() { ["subject"] = "Never changed" }));

        Assert.Equal("Before", await fixture.Database.ScalarAsync<string>("SELECT string_agg(subject, ',') FROM sample.request"));
        Assert.Equal(1, await fixture.Database.ScalarAsync<int>("SELECT version FROM sample.request"));
    }
}
