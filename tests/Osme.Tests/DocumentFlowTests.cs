// SPDX-License-Identifier: LGPL-3.0-or-later
using System.Net;
using System.Text.Json;

namespace Osme.Tests;

/// <summary>
/// States, what they require and a field that points at an account, enforced by the core for a
/// document that only declares them (specs/estados-de-documento and specs/motor-de-documentos;
/// change 0-3-1, decisions 10 to 13 and 15). flow brings the order: draft, sent, done (requires
/// the outcome) and archived (final); Handler changes orders, Customer only raises and sees its own.
/// </summary>
public class DocumentFlowTests
{
    private const string Orders = "/api/docs/flow.order";
    private const string Owners = Orders + "/fields/owner_id/accounts";

    private sealed record Server(TestDatabase Database, OsmeApp App, HttpClient Administrator) : IAsyncDisposable
    {
        public static async Task<Server> StartAsync()
        {
            var database = await TestDatabase.CreateAsync();
            var app = new OsmeApp(database.ConnectionString, Repo.FlowPackages);
            return new Server(database, app, await app.AdministratorAsync());
        }

        public async Task<(HttpClient Browser, Guid Id)> AccountAsync(string username, params string[] roles)
        {
            var account = await Database.AddAccountAsync(username);
            foreach (var role in roles) await Database.GiveRoleAsync(account, role);
            var browser = App.Browser();
            Assert.Equal(HttpStatusCode.OK, (await OsmeApp.SignInAsync(browser, username)).Status);
            return (browser, account);
        }

        public async Task<HttpClient> HandlerAsync(string username = "handler") => (await AccountAsync(username, "Handler")).Browser;

        public async ValueTask DisposeAsync()
        {
            await App.DisposeAsync();
            await Database.DisposeAsync();
        }
    }

    private static async Task<JsonElement> CreateAsync(HttpClient browser, object? body = null)
    {
        var created = await ApiTests.Send(browser, HttpMethod.Post, Orders, body ?? new { title = "An order" });
        Assert.Equal(HttpStatusCode.Created, created.Status);
        return created.Body.GetProperty("data");
    }

    private static string Id(JsonElement record) => record.GetProperty("id").GetString()!;

    private static Task<(HttpStatusCode Status, JsonElement Body)> PatchAsync(HttpClient browser, string id, object body) =>
        ApiTests.Send(browser, HttpMethod.Patch, $"{Orders}/{id}", body);

    private static async Task<JsonElement> ChangedAsync(HttpClient browser, string id, object body)
    {
        var changed = await PatchAsync(browser, id, body);
        Assert.True(changed.Status == HttpStatusCode.OK, changed.Body.GetRawText());
        return changed.Body.GetProperty("data");
    }

    private static async Task<JsonElement> ReadAsync(HttpClient browser, string id) =>
        (await ApiTests.Send(browser, HttpMethod.Get, $"{Orders}/{id}")).Body.GetProperty("data");

    private static string Code((HttpStatusCode Status, JsonElement Body) response) =>
        response.Body.GetProperty("error").GetProperty("code").GetString()!;

    private static (string?, string?)[] Fields((HttpStatusCode Status, JsonElement Body) response) =>
        [.. response.Body.GetProperty("error").GetProperty("fields").EnumerateArray()
            .Select(f => (f.GetProperty("field").GetString(), f.GetProperty("code").GetString()))];

    private static void AssertInvalid((HttpStatusCode Status, JsonElement Body) response, string field, string code)
    {
        Assert.Equal((HttpStatusCode.UnprocessableEntity, "validation"), (response.Status, Code(response)));
        Assert.Equal([(field, code)], Fields(response));
    }

    private static string? Status(JsonElement record) => record.GetProperty("status").GetString();

    private static string? OwnerName(JsonElement record) =>
        record.GetProperty("owner_id").ValueKind == JsonValueKind.Null ? null : record.GetProperty("owner_id").GetProperty("name").GetString();

    // ---- States ----

    [Fact]
    public async Task A_record_is_born_in_the_initial_state_whatever_the_caller_sends()
    {
        await using var server = await Server.StartAsync();

        var plain = await CreateAsync(server.Administrator);
        var forced = await CreateAsync(server.Administrator, new { title = "Forced", status = "done" });

        Assert.Equal(("draft", "draft"), (Status(plain), Status(forced)));
    }

    [Fact]
    public async Task The_description_lists_the_states_the_transitions_and_what_each_state_requires()
    {
        await using var server = await Server.StartAsync();

        var order = (await ApiTests.Send(server.Administrator, HttpMethod.Get, "/api/meta/flow.order")).Body.GetProperty("data");

        Assert.Equal(
            ["draft|Draft|info|True|False", "sent|Sent|warning|False|False", "done|Done|success|False|False", "archived|Archived|neutral|False|True"],
            order.GetProperty("states").EnumerateArray().Select(s =>
                $"{s.GetProperty("value").GetString()}|{s.GetProperty("label").GetString()}|{s.GetProperty("tone").GetString()}|"
                + $"{s.GetProperty("isInitial").GetBoolean()}|{s.GetProperty("isFinal").GetBoolean()}"));
        Assert.Equal(
            ["draft>sent Send", "sent>done Finish", "done>sent Reopen", "done>archived Archive"],
            order.GetProperty("transitions").EnumerateArray().Select(t =>
                $"{t.GetProperty("from").GetString()}>{t.GetProperty("to").GetString()} {t.GetProperty("label").GetString()}"));
        var fields = order.GetProperty("fields").EnumerateArray().ToDictionary(f => f.GetProperty("name").GetString()!);
        Assert.Equal(["done"], fields["outcome"].GetProperty("requiredIn").EnumerateArray().Select(s => s.GetString()));
        Assert.Equal(JsonValueKind.Null, fields["title"].GetProperty("requiredIn").ValueKind);
        Assert.Equal(("state", true), (fields["status"].GetProperty("type").GetString(), fields["status"].GetProperty("readOnly").GetBoolean()));
        Assert.Equal("account", fields["owner_id"].GetProperty("type").GetString());
        // What a record is not born with is said, so the form to create does not ask for it.
        Assert.Equal(
            [("title", true), ("outcome", false), ("owner_id", false)],
            new[] { "title", "outcome", "owner_id" }.Select(name => (name, fields[name].GetProperty("inCreate").GetBoolean())));
    }

    [Fact]
    public async Task A_document_without_states_publishes_none()
    {
        await using var database = await TestDatabase.CreateAsync();
        await using var app = new OsmeApp(database.ConnectionString, Repo.RolePackages);

        var job = (await ApiTests.Send(await app.AdministratorAsync(), HttpMethod.Get, "/api/meta/gamma.job")).Body.GetProperty("data");

        Assert.Equal(JsonValueKind.Null, job.GetProperty("states").ValueKind);
        Assert.Equal(JsonValueKind.Null, job.GetProperty("transitions").ValueKind);
    }

    [Fact]
    public async Task A_declared_transition_changes_the_state_and_the_log_keeps_the_one_before_and_the_new_one()
    {
        await using var server = await Server.StartAsync();
        var handler = await server.HandlerAsync();
        var order = await CreateAsync(handler);

        var sent = await ChangedAsync(handler, Id(order), new { status = "sent", version = 1 });

        Assert.Equal(("sent", 2), (Status(sent), sent.GetProperty("version").GetInt32()));
        var history = (await ApiTests.Send(handler, HttpMethod.Get, $"{Orders}/{Id(order)}/history")).Body.GetProperty("data");
        var change = history[0].GetProperty("changes")[0];
        // The log shows the label of each state, not its internal value.
        Assert.Equal(
            ("status", "Draft", "Sent"),
            (change.GetProperty("field").GetString(), change.GetProperty("old").GetString(), change.GetProperty("new").GetString()));
        Assert.False(string.IsNullOrEmpty(change.GetProperty("label").GetString()));
    }

    [Theory]
    [InlineData("draft", "done")]
    [InlineData("draft", "archived")]
    [InlineData("sent", "draft")]
    [InlineData("sent", "archived")]
    public async Task A_transition_that_is_not_declared_is_refused_naming_where_one_can_go(string from, string to)
    {
        await using var server = await Server.StartAsync();
        var order = await CreateAsync(server.Administrator);
        var version = 1;
        if (from == "sent") version = (await ChangedAsync(server.Administrator, Id(order), new { status = "sent", version })).GetProperty("version").GetInt32();

        var refused = await PatchAsync(server.Administrator, Id(order), new { status = to, outcome = "Filled", version });

        AssertInvalid(refused, "status", "invalid_transition");
        Assert.Equal(
            [from == "draft" ? "sent" : "done"],
            refused.Body.GetProperty("error").GetProperty("fields")[0].GetProperty("options").EnumerateArray().Select(o => o.GetString()));
        var after = await ReadAsync(server.Administrator, Id(order));
        Assert.Equal((from, JsonValueKind.Null), (Status(after), after.GetProperty("outcome").ValueKind));
    }

    [Theory]
    [InlineData("""{"status":"vanished","version":1}""", "invalid_option")]
    [InlineData("""{"status":"","version":1}""", "invalid_option")]
    [InlineData("""{"status":null,"version":1}""", "invalid_option")]
    [InlineData("""{"status":7,"version":1}""", "invalid_type")]
    public async Task A_state_the_document_does_not_declare_is_refused(string body, string code)
    {
        await using var server = await Server.StartAsync();
        var order = await CreateAsync(server.Administrator);

        var refused = await PatchAsync(server.Administrator, Id(order), JsonSerializer.Deserialize<JsonElement>(body));

        AssertInvalid(refused, "status", code);
        Assert.Equal("draft", Status(await ReadAsync(server.Administrator, Id(order))));
    }

    [Fact]
    public async Task Sending_the_state_the_record_already_has_changes_nothing()
    {
        await using var server = await Server.StartAsync();
        var order = await CreateAsync(server.Administrator);

        var same = await ChangedAsync(server.Administrator, Id(order), new { status = "draft", version = 1 });

        Assert.Equal(("draft", 1), (Status(same), same.GetProperty("version").GetInt32()));
    }

    [Fact]
    public async Task Without_the_permission_to_change_a_declared_transition_is_forbidden()
    {
        await using var server = await Server.StartAsync();
        var (customer, _) = await server.AccountAsync("customer", "Customer");
        var order = await CreateAsync(customer);

        var refused = await PatchAsync(customer, Id(order), new { status = "sent", version = 1 });

        Assert.Equal((HttpStatusCode.Forbidden, "forbidden"), (refused.Status, Code(refused)));
        Assert.Equal("draft", Status(await ReadAsync(customer, Id(order))));
    }

    [Fact]
    public async Task A_state_that_requires_a_field_is_not_entered_without_it_and_is_entered_when_it_comes_in_the_same_request()
    {
        await using var server = await Server.StartAsync();
        var order = await CreateAsync(server.Administrator);
        await ChangedAsync(server.Administrator, Id(order), new { status = "sent", version = 1 });

        var empty = await PatchAsync(server.Administrator, Id(order), new { status = "done", version = 2 });
        var blank = await PatchAsync(server.Administrator, Id(order), new { status = "done", outcome = "   ", version = 2 });
        AssertInvalid(empty, "outcome", "required");
        AssertInvalid(blank, "outcome", "required");
        Assert.Equal("sent", Status(await ReadAsync(server.Administrator, Id(order))));

        var done = await ChangedAsync(server.Administrator, Id(order), new { status = "done", outcome = "Delivered", version = 2 });
        Assert.Equal(("done", "Delivered"), (Status(done), done.GetProperty("outcome").GetString()));
    }

    [Fact]
    public async Task A_field_filled_before_lets_the_state_that_requires_it_be_entered()
    {
        await using var server = await Server.StartAsync();
        var order = await CreateAsync(server.Administrator);
        await ChangedAsync(server.Administrator, Id(order), new { outcome = "Known before it was sent", version = 1 });
        await ChangedAsync(server.Administrator, Id(order), new { status = "sent", version = 2 });

        Assert.Equal("done", Status(await ChangedAsync(server.Administrator, Id(order), new { status = "done", version = 3 })));
    }

    [Fact]
    public async Task While_a_record_is_in_a_state_the_field_it_requires_can_be_corrected_but_not_emptied_and_survives_leaving_it()
    {
        await using var server = await Server.StartAsync();
        var order = await CreateAsync(server.Administrator);
        await ChangedAsync(server.Administrator, Id(order), new { status = "sent", version = 1 });
        await ChangedAsync(server.Administrator, Id(order), new { status = "done", outcome = "Delivered", version = 2 });

        AssertInvalid(await PatchAsync(server.Administrator, Id(order), new { outcome = "", version = 3 }), "outcome", "required");
        var corrected = await ChangedAsync(server.Administrator, Id(order), new { outcome = "Delivered twice", version = 3 });
        var reopened = await ChangedAsync(server.Administrator, Id(order), new { status = "sent", version = 4 });

        Assert.Equal("Delivered twice", corrected.GetProperty("outcome").GetString());
        Assert.Equal(("sent", "Delivered twice"), (Status(reopened), reopened.GetProperty("outcome").GetString()));
        // Out of the state that requires it, it may be emptied again.
        Assert.Equal(JsonValueKind.Null, (await ChangedAsync(server.Administrator, Id(order), new { outcome = "", version = 5 })).GetProperty("outcome").ValueKind);
    }

    [Fact]
    public async Task A_record_in_a_final_state_takes_no_change_at_all()
    {
        await using var server = await Server.StartAsync();
        var handler = await server.HandlerAsync();
        var order = await CreateAsync(handler);
        await ChangedAsync(handler, Id(order), new { status = "sent", version = 1 });
        await ChangedAsync(handler, Id(order), new { status = "done", outcome = "Delivered", version = 2 });
        await ChangedAsync(handler, Id(order), new { status = "archived", version = 3 });

        foreach (var body in new object[]
        {
            new { status = "done", version = 4 }, new { title = "Rewritten", version = 4 },
            new { owner_id = (string?)null, version = 4 }, new { status = "archived", version = 4 }, new { version = 4 },
        })
        {
            var refused = await PatchAsync(handler, Id(order), body);
            Assert.Equal((HttpStatusCode.Conflict, "final"), (refused.Status, Code(refused)));
        }
        var after = await ReadAsync(handler, Id(order));
        Assert.Equal(("archived", "An order", 4), (Status(after), after.GetProperty("title").GetString(), after.GetProperty("version").GetInt32()));
        Assert.Equal(4L, await server.Database.ScalarAsync<long>("SELECT count(*) FROM core.change_log"));
    }

    // ---- A field that points at an account ----

    [Fact]
    public async Task The_column_of_an_account_field_points_at_the_accounts_of_the_core_with_its_index()
    {
        await using var server = await Server.StartAsync();

        Assert.Equal("uuid", await server.Database.ScalarAsync<string>(
            "SELECT data_type FROM information_schema.columns WHERE table_schema = 'flow' AND table_name = 'order' AND column_name = 'owner_id'"));
        Assert.Equal("core.user_account", await server.Database.ScalarAsync<string>(
            "SELECT confrelid::regclass::text FROM pg_constraint WHERE conname = 'fk_order__owner_id'"));
        Assert.Equal(1L, await server.Database.ScalarAsync<long>(
            "SELECT count(*) FROM pg_indexes WHERE schemaname = 'flow' AND indexname = 'ix_order__owner_id'"));
    }

    [Fact]
    public async Task An_account_that_can_change_the_document_is_accepted_and_comes_back_with_its_name()
    {
        await using var server = await Server.StartAsync();
        var (handler, handlerId) = await server.AccountAsync("handler", "Handler");
        var (customer, _) = await server.AccountAsync("customer", "Customer");
        var order = await CreateAsync(customer);
        Assert.Null(OwnerName(order));

        var owned = await ChangedAsync(handler, Id(order), new { owner_id = handlerId, version = 1 });

        Assert.Equal((handlerId, "handler Test"), (owned.GetProperty("owner_id").GetProperty("id").GetGuid(), OwnerName(owned)));
        Assert.Equal("draft", Status(owned));
        // Whoever sees the record sees who has it: the name and the identifier, nothing else of the account.
        var seen = (await ReadAsync(customer, Id(order))).GetProperty("owner_id");
        Assert.Equal(["id", "name"], seen.EnumerateObject().Select(p => p.Name));
        Assert.Equal("handler Test", OwnerName((await ApiTests.Send(customer, HttpMethod.Get, Orders)).Body.GetProperty("data")[0]));
        var change = (await ApiTests.Send(handler, HttpMethod.Get, $"{Orders}/{Id(order)}/history")).Body.GetProperty("data")[0].GetProperty("changes")[0];
        Assert.Equal((JsonValueKind.Null, "handler Test"), (change.GetProperty("old").ValueKind, change.GetProperty("new").GetString()));
    }

    [Fact]
    public async Task An_account_that_cannot_change_the_document_is_refused_naming_the_field()
    {
        await using var server = await Server.StartAsync();
        var handler = await server.HandlerAsync();
        var (_, customerId) = await server.AccountAsync("customer", "Customer");
        var inactive = await server.Database.AddAccountAsync("gone", isActive: false);
        await server.Database.GiveRoleAsync(inactive, "Handler");
        var order = await CreateAsync(handler);

        // Nor the system account: it is for installing and recovering, not for attending.
        var system = await server.Database.ScalarAsync<Guid>("SELECT id FROM core.user_account WHERE is_system");

        foreach (var owner in new object[] { customerId, inactive, system, Guid.CreateVersion7(), "not-an-id" })
            AssertInvalid(await PatchAsync(handler, Id(order), new { owner_id = owner, version = 1 }), "owner_id", "invalid_account");
        Assert.Null(OwnerName(await ReadAsync(handler, Id(order))));
    }

    [Fact]
    public async Task A_record_is_born_pointing_at_no_account_and_without_what_only_a_later_state_requires_whatever_is_sent()
    {
        await using var server = await Server.StartAsync();
        var (handler, handlerId) = await server.AccountAsync("handler", "Handler");
        var (customer, _) = await server.AccountAsync("customer", "Customer");

        foreach (var (browser, owner) in new (HttpClient, object)[] { (customer, handlerId), (handler, handlerId), (handler, "not-an-id") })
        {
            var born = await CreateAsync(browser, new { title = "Born owned", owner_id = owner, outcome = "Decided beforehand" });
            Assert.Null(OwnerName(born));
            Assert.Equal(JsonValueKind.Null, born.GetProperty("outcome").ValueKind);
        }
        // Neither is in what the log says the record was born with.
        Assert.Equal(0L, await server.Database.ScalarAsync<long>(
            "SELECT count(*) FROM core.change_log WHERE changes::text LIKE '%owner_id%' OR changes::text LIKE '%outcome%'"));
    }

    [Fact]
    public async Task A_record_that_points_at_an_account_can_be_left_pointing_at_none()
    {
        await using var server = await Server.StartAsync();
        var (handler, handlerId) = await server.AccountAsync("handler", "Handler");
        var owned = await ChangedAsync(handler, Id(await CreateAsync(handler)), new { owner_id = handlerId, version = 1 });

        var freed = await ChangedAsync(handler, Id(owned), new { owner_id = (string?)null, version = 2 });

        Assert.Equal("handler Test", OwnerName(owned));
        Assert.Null(OwnerName(freed));
        Assert.Equal("draft", Status(freed));
    }

    [Fact]
    public async Task Many_assignments_at_once_all_go_through_with_few_connections()
    {
        // A server with ten connections to the database, and forty assignments at once: if each
        // one held a row and waited for a second connection to ask about the account, the ten
        // that got in first would wait for ever for the connections they themselves hold.
        await using var database = await TestDatabase.CreateAsync();
        var few = new Npgsql.NpgsqlConnectionStringBuilder(database.ConnectionString) { MaxPoolSize = 10, Timeout = 5 }.ToString();
        await using var app = new OsmeApp(few, Repo.FlowPackages);
        var administrator = await app.AdministratorAsync();
        var me = (await ApiTests.Send(administrator, HttpMethod.Get, Owners)).Body.GetProperty("data")[0].GetProperty("id").GetGuid();
        var orders = new List<string>();
        for (var i = 0; i < 40; i++) orders.Add(Id(await CreateAsync(administrator)));

        var answers = await Task.WhenAll(orders.Select(id => PatchAsync(administrator, id, new { owner_id = me, version = 1 })));

        Assert.All(answers, answer => Assert.Equal(HttpStatusCode.OK, answer.Status));
        Assert.Equal(40L, await database.ScalarAsync<long>("SELECT count(*) FROM flow.\"order\" WHERE owner_id IS NOT NULL"));
    }

    [Fact]
    public async Task Changing_one_field_leaves_the_others_as_they_were()
    {
        await using var server = await Server.StartAsync();
        var (handler, handlerId) = await server.AccountAsync("handler", "Handler");
        var order = await ChangedAsync(handler, Id(await CreateAsync(handler)), new { outcome = "So far", owner_id = handlerId, version = 1 });

        var renamed = await ChangedAsync(handler, Id(order), new { title = "Renamed", version = 2 });

        Assert.Equal(
            ("Renamed", "So far", "handler Test", "draft"),
            (renamed.GetProperty("title").GetString(), renamed.GetProperty("outcome").GetString(), OwnerName(renamed), Status(renamed)));
    }

    [Fact]
    public async Task The_history_of_a_record_delivers_its_two_hundred_newest_movements()
    {
        await using var server = await Server.StartAsync();
        var order = await CreateAsync(server.Administrator);
        await server.Database.ScalarAsync<object>($"""
            INSERT INTO core.change_log (id, occurred_at, document_key, record_id, action, changes)
            SELECT gen_random_uuid(), now() - interval '1 year', 'flow.order', '{Id(order)}', 'update', '[{"{"}"field":"title","old":"a","new":"b"{"}"}]'
            FROM generate_series(1, 230)
            """);

        var history = (await ApiTests.Send(server.Administrator, HttpMethod.Get, $"{Orders}/{Id(order)}/history")).Body.GetProperty("data");

        Assert.Equal(200, history.GetArrayLength());
        // The newest one is the creation, made now; the ones left out are the oldest.
        Assert.Equal("create", history[0].GetProperty("action").GetString());
    }

    [Fact]
    public async Task An_account_that_is_deactivated_stays_in_the_records_and_leaves_the_list_of_those_the_field_accepts()
    {
        await using var server = await Server.StartAsync();
        var (handler, _) = await server.AccountAsync("handler", "Handler");
        var (_, leavingId) = await server.AccountAsync("leaving", "Handler");
        var order = await ChangedAsync(handler, Id(await CreateAsync(handler)), new { owner_id = leavingId, version = 1 });

        await server.Database.ScalarAsync<object>("UPDATE core.user_account SET is_active = false WHERE username = 'leaving'");

        Assert.Equal("leaving Test", OwnerName(await ReadAsync(handler, Id(order))));
        var accepted = (await ApiTests.Send(handler, HttpMethod.Get, Owners)).Body.GetProperty("data");
        Assert.DoesNotContain(accepted.EnumerateArray(), a => a.GetProperty("id").GetGuid() == leavingId);
        // Another change does not trip over the owner that is no longer accepted.
        Assert.Equal("Still here", (await ChangedAsync(handler, Id(order), new { title = "Still here", version = 2 })).GetProperty("title").GetString());
    }

    [Fact]
    public async Task Whoever_can_change_the_document_gets_the_accounts_the_field_accepts_with_identifier_and_name_only()
    {
        await using var server = await Server.StartAsync();
        var (handler, handlerId) = await server.AccountAsync("handler", "Handler");
        await server.AccountAsync("customer", "Customer");
        var inactive = await server.Database.AddAccountAsync("gone", isActive: false);
        await server.Database.GiveRoleAsync(inactive, "Handler");
        Assert.Equal(HttpStatusCode.Forbidden, (await ApiTests.Send(handler, HttpMethod.Get, "/api/users")).Status);

        var accepted = await ApiTests.Send(handler, HttpMethod.Get, Owners);

        Assert.Equal(HttpStatusCode.OK, accepted.Status);
        var accounts = accepted.Body.GetProperty("data");
        // The active accounts of people that can change orders: the handler and the administrator.
        // Not the system account, though it is an administrator too.
        Assert.Equal(
            ["Ana Admin", "handler Test"],
            accounts.EnumerateArray().Select(a => a.GetProperty("name").GetString()).Order(StringComparer.Ordinal));
        Assert.Contains(accounts.EnumerateArray(), a => a.GetProperty("id").GetGuid() == handlerId);
        Assert.All(accounts.EnumerateArray(), a => Assert.Equal(["id", "name"], a.EnumerateObject().Select(p => p.Name)));
    }

    [Fact]
    public async Task Whoever_cannot_change_the_document_does_not_get_that_list()
    {
        await using var server = await Server.StartAsync();
        var (customer, _) = await server.AccountAsync("customer", "Customer");
        var (nobody, _) = await server.AccountAsync("nobody");

        var forbidden = await ApiTests.Send(customer, HttpMethod.Get, Owners);
        var hidden = await ApiTests.Send(nobody, HttpMethod.Get, Owners);

        Assert.Equal((HttpStatusCode.Forbidden, "forbidden", JsonValueKind.Null), (forbidden.Status, Code(forbidden), forbidden.Body.GetProperty("data").ValueKind));
        Assert.Equal((HttpStatusCode.NotFound, "not_found"), (hidden.Status, Code(hidden)));
        Assert.Equal(HttpStatusCode.Unauthorized, (await ApiTests.Send(server.App.Browser(), HttpMethod.Get, Owners)).Status);
    }

    [Theory]
    [InlineData(Orders + "/fields/title/accounts")]
    [InlineData(Orders + "/fields/vanished/accounts")]
    [InlineData(Orders + "/fields/status/accounts")]
    public async Task A_field_that_is_not_an_account_has_no_list(string url)
    {
        await using var server = await Server.StartAsync();

        Assert.Equal(HttpStatusCode.NotFound, (await ApiTests.Send(server.Administrator, HttpMethod.Get, url)).Status);
    }
}
