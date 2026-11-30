// SPDX-License-Identifier: LGPL-3.0-or-later
using System.Net;
using System.Text.Json;

namespace Osme.Tests;

/// <summary>The scenarios of specs/primer-arranque, through the real server (change 0-2-2).</summary>
public class FirstStartTests
{
    private const string State = "/api/session";
    private const string Setup = "/api/setup";
    private const string PasswordChange = "/api/session/password";
    private const string Other = OsmeApp.OtherMachine;

    private static string? CodeOf((HttpStatusCode Status, JsonElement Body) response) =>
        response.Body.GetProperty("error").GetProperty("code").GetString();

    private static string Refusal(string code) => $$$"""{"ok":false,"data":null,"error":{"code":"{{{code}}}","fields":null}}""";

    /// <summary>Companies and accounts of people: the system account is always there and is not counted.</summary>
    private static async Task<string> RowsAsync(TestDatabase database) => (await database.ScalarAsync<string>(
        "SELECT (SELECT count(*) FROM core.company) || ' ' || (SELECT count(*) FROM core.user_account WHERE NOT is_system)"))!;

    private static async Task<(TestDatabase Database, OsmeApp App)> StartAsync()
    {
        var database = await TestDatabase.CreateAsync();
        return (database, new OsmeApp(database.ConnectionString, Repo.Packages));
    }

    private static Task<(HttpStatusCode Status, JsonElement Body)> StateAsync(HttpClient browser) =>
        ApiTests.Send(browser, HttpMethod.Get, State);

    // --- Una instalación vacía pide crear la empresa y su administrador ---

    [Theory]
    [InlineData(null)]
    [InlineData(Other)]
    public async Task A_new_installation_says_nobody_is_signed_in_and_nothing_else_from_any_machine(string? from)
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;

        var state = await StateAsync(app.Browser(from));

        // Scenarios "Primer arranque" and "Estado sin sesión antes del alta inicial": no company, no account, no password.
        Assert.Equal(HttpStatusCode.OK, state.Status);
        Assert.Equal("""{"state":"signed_out"}""", state.Body.GetProperty("data").GetRawText());
        Assert.DoesNotContain(app.TemporaryPassword()!, state.Body.GetRawText());
    }

    [Fact]
    public async Task System_gets_in_with_the_password_of_the_log_changes_it_and_is_left_before_the_initial_setup()
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;
        var browser = app.Browser(from: Other);
        var temporary = app.TemporaryPassword()!;

        var entered = await OsmeApp.SignInAsync(browser, "system", temporary);

        // With the temporary password: inside, and only to change it.
        Assert.Equal(HttpStatusCode.OK, entered.Status);
        var account = entered.Body.GetProperty("data").GetProperty("account");
        Assert.Equal(("system", true, true, JsonValueKind.Null), (
            account.GetProperty("username").GetString(), account.GetProperty("isSystem").GetBoolean(),
            account.GetProperty("mustChangePassword").GetBoolean(), account.GetProperty("name").ValueKind));
        Assert.Equal(Refusal("password_change_required"), (await ApiTests.Send(browser, HttpMethod.Post, Setup, OsmeApp.SetupForm())).Body.GetRawText());
        Assert.Equal("0 0", await RowsAsync(database));

        var changed = await ApiTests.Send(browser, HttpMethod.Post, PasswordChange, new { current_password = temporary, password = OsmeApp.SystemPassword });

        Assert.Equal(HttpStatusCode.OK, changed.Status);
        var data = (await StateAsync(browser)).Body.GetProperty("data");
        Assert.Equal(("signed_in", true, JsonValueKind.Null, false, true), (
            data.GetProperty("state").GetString(), data.GetProperty("setupRequired").GetBoolean(), data.GetProperty("company").ValueKind,
            data.GetProperty("account").GetProperty("mustChangePassword").GetBoolean(), data.GetProperty("isAdministrator").GetBoolean()));
        Assert.DoesNotContain(temporary, entered.Body.GetRawText() + changed.Body.GetRawText() + data.GetRawText());
    }

    [Fact]
    public async Task A_complete_setup_creates_company_and_administrator_and_system_stays_inside_with_its_session()
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;
        var system = await app.SystemAsync();
        var cookieBefore = (await ApiTests.Send(system, HttpMethod.Get, State)).Status;

        using var request = new HttpRequestMessage(HttpMethod.Post, Setup) { Content = System.Net.Http.Json.JsonContent.Create(OsmeApp.SetupForm()) };
        using var response = await system.SendAsync(request);
        var body = await System.Net.Http.Json.HttpContentJsonExtensions.ReadFromJsonAsync<JsonElement>(response.Content);

        Assert.Equal(HttpStatusCode.OK, cookieBefore);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal("1 1", await RowsAsync(database));
        // The same session: no new cookie is handed out.
        Assert.False(response.Headers.Contains("Set-Cookie"));
        var data = body.GetProperty("data");
        Assert.Equal(("signed_in", false, "Acme", "system", true), (
            data.GetProperty("state").GetString(), data.GetProperty("setupRequired").GetBoolean(),
            data.GetProperty("company").GetProperty("name").GetString(),
            data.GetProperty("account").GetProperty("username").GetString(), data.GetProperty("isAdministrator").GetBoolean()));
        Assert.Equal(data.GetRawText(), (await StateAsync(system)).Body.GetProperty("data").GetRawText());
        Assert.Equal(HttpStatusCode.OK, (await ApiTests.Send(system, HttpMethod.Get, "/api/meta")).Status);

        // The person signs in with what was typed in the setup, as administrator.
        var person = await OsmeApp.SignInAsync(app.Browser(), OsmeApp.AdministratorUsername);
        Assert.Equal(HttpStatusCode.OK, person.Status);
        var entered = person.Body.GetProperty("data");
        Assert.Equal(("admin", "Ana Admin", false, false, true, false), (
            entered.GetProperty("account").GetProperty("username").GetString(), entered.GetProperty("account").GetProperty("name").GetString(),
            entered.GetProperty("account").GetProperty("mustChangePassword").GetBoolean(), entered.GetProperty("account").GetProperty("isSystem").GetBoolean(),
            entered.GetProperty("isAdministrator").GetBoolean(), entered.GetProperty("setupRequired").GetBoolean()));

        // Nothing of any password travels back.
        Assert.DoesNotContain(OsmeApp.Password, body.GetRawText());
        Assert.DoesNotContain("argon2", body.GetRawText());
        Assert.DoesNotContain("hash", body.GetRawText(), StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task A_password_outside_the_rules_is_refused_pointing_at_it_and_nothing_is_created()
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;
        var system = await app.SystemAsync();

        var response = await ApiTests.Send(system, HttpMethod.Post, Setup, OsmeApp.SetupForm(password: "Abcdefg1"));

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.Status);
        Assert.Equal("validation", CodeOf(response));
        var error = Assert.Single(response.Body.GetProperty("error").GetProperty("fields").EnumerateArray());
        Assert.Equal(("password", "missing_symbol"), (error.GetProperty("field").GetString(), error.GetProperty("code").GetString()));
        Assert.Equal("0 0", await RowsAsync(database));
        Assert.True((await StateAsync(system)).Body.GetProperty("data").GetProperty("setupRequired").GetBoolean());
    }

    [Theory]
    [InlineData("system")]
    [InlineData("System")]
    public async Task The_reserved_username_is_refused_for_the_administrator_and_nothing_is_created(string username)
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;

        var response = await ApiTests.Send(await app.SystemAsync(), HttpMethod.Post, Setup, OsmeApp.SetupForm(username));

        Assert.Equal(HttpStatusCode.UnprocessableEntity, response.Status);
        var error = Assert.Single(response.Body.GetProperty("error").GetProperty("fields").EnumerateArray());
        Assert.Equal(("username", "reserved"), (error.GetProperty("field").GetString(), error.GetProperty("code").GetString()));
        Assert.Equal("0 0", await RowsAsync(database));
    }

    // --- Nada más funciona hasta completar el alta inicial ---

    [Theory]
    [InlineData("GET", "/api/docs/itdesk.ticket")]
    [InlineData("POST", "/api/docs/itdesk.ticket")]
    [InlineData("GET", "/api/meta")]
    [InlineData("GET", "/api/meta/itdesk.ticket")]
    [InlineData("GET", "/api/packages")]
    [InlineData("GET", "/api/users")]
    [InlineData("GET", "/api/anything/else")]
    public async Task Before_the_setup_nothing_else_answers_with_a_session_or_without_and_no_data_comes_back(string method, string url)
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;
        var body = method == "GET" ? null : new { title = "x" };

        var without = await ApiTests.Send(app.Browser(), new HttpMethod(method), url, body);
        var withSystem = await ApiTests.Send(await app.SystemAsync(), new HttpMethod(method), url, body);

        Assert.Equal(HttpStatusCode.Conflict, without.Status);
        Assert.Equal(Refusal("setup_required"), without.Body.GetRawText());
        Assert.Equal(HttpStatusCode.Conflict, withSystem.Status);
        Assert.Equal(Refusal("setup_required"), withSystem.Body.GetRawText());
    }

    [Fact]
    public async Task Before_the_setup_any_other_username_is_refused_like_a_wrong_password()
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;

        var other = await OsmeApp.SignInAsync(app.Browser(), "admin");
        var wrong = await OsmeApp.SignInAsync(app.Browser(), "system", "Wrong000!");

        Assert.Equal(HttpStatusCode.Unauthorized, other.Status);
        Assert.Equal(wrong.Body.GetRawText(), other.Body.GetRawText());
        Assert.Equal(Refusal("invalid_credentials"), other.Body.GetRawText());
    }

    [Fact]
    public async Task Before_the_setup_system_can_leave_and_come_back()
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;
        var system = await app.SystemAsync();

        var left = await ApiTests.Send(system, HttpMethod.Delete, State);

        Assert.Equal(HttpStatusCode.OK, left.Status);
        Assert.Equal("""{"state":"signed_out"}""", left.Body.GetProperty("data").GetRawText());
        Assert.Equal("""{"state":"signed_out"}""", (await StateAsync(system)).Body.GetProperty("data").GetRawText());
        Assert.Equal(HttpStatusCode.OK, (await OsmeApp.SignInAsync(system, "system", OsmeApp.SystemPassword)).Status);
    }

    // --- El alta inicial ocurre una sola vez ---

    [Theory]
    [InlineData(null)]
    [InlineData(Other)]
    public async Task Without_a_session_the_setup_is_refused_from_any_machine_and_nothing_is_created(string? from)
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;

        var response = await ApiTests.Send(app.Browser(from), HttpMethod.Post, Setup, OsmeApp.SetupForm());

        Assert.Equal(HttpStatusCode.Unauthorized, response.Status);
        Assert.Equal(Refusal("unauthenticated"), response.Body.GetRawText());
        Assert.Equal("0 0", await RowsAsync(database));
    }

    [Fact]
    public async Task A_second_setup_by_system_is_refused_and_changes_nothing()
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;
        var system = await app.SystemAsync();
        await ApiTests.Send(system, HttpMethod.Post, Setup, OsmeApp.SetupForm());

        var response = await ApiTests.Send(system, HttpMethod.Post, Setup, new
        {
            company_name = "Other", given_name = "Someone", first_surname = "Else", username = "other", password = OsmeApp.Password,
        });

        Assert.Equal(HttpStatusCode.Conflict, response.Status);
        Assert.Equal("setup_done", CodeOf(response));
        Assert.Equal("Acme|admin", await database.ScalarAsync<string>(
            "SELECT string_agg(c.name || '|' || u.username, ',') FROM core.company c, core.user_account u WHERE NOT u.is_system"));
    }

    [Fact]
    public async Task Once_set_up_the_setup_asks_for_a_session_first_and_then_for_the_system_account()
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;
        var administrator = await app.AdministratorAsync();

        var without = await ApiTests.Send(app.Browser(), HttpMethod.Post, Setup, OsmeApp.SetupForm("other"));
        var person = await ApiTests.Send(administrator, HttpMethod.Post, Setup, OsmeApp.SetupForm("other"));

        Assert.Equal((HttpStatusCode.Unauthorized, "unauthenticated"), (without.Status, CodeOf(without)));
        Assert.Equal((HttpStatusCode.Forbidden, "forbidden"), (person.Status, CodeOf(person)));
        Assert.Equal("1 1", await RowsAsync(database));
    }

    [Fact]
    public async Task Two_setups_at_once_by_system_leave_one_company_and_one_person()
    {
        var (database, app) = await StartAsync();
        await using var _ = database; await using var __ = app;
        var system = await app.SystemAsync();

        var answers = await Task.WhenAll(Enumerable.Range(0, 4).Select(i =>
            ApiTests.Send(system, HttpMethod.Post, Setup, OsmeApp.SetupForm($"admin{i}"))));

        Assert.Single(answers, a => a.Status == HttpStatusCode.Created);
        Assert.Equal(3, answers.Count(a => a.Status == HttpStatusCode.Conflict && CodeOf(a) == "setup_done"));
        Assert.Equal("1 1", await RowsAsync(database));
    }

    // --- La cuenta de sistema al arrancar, por el servidor real ---

    [Fact]
    public async Task The_start_writes_the_temporary_password_once_and_a_restart_writes_none()
    {
        await using var database = await TestDatabase.CreateAsync();
        string temporary;
        await using (var first = new OsmeApp(database.ConnectionString, Repo.Packages))
        {
            temporary = first.TemporaryPassword()!;
            Assert.Single(first.Log.Entries, e => e.Message.Contains(temporary));
        }

        await using var restarted = new OsmeApp(database.ConnectionString, Repo.Packages);

        Assert.Null(restarted.TemporaryPassword());
        Assert.DoesNotContain(restarted.Log.Entries, e => e.Message.Contains("password", StringComparison.OrdinalIgnoreCase));
        // The same account with the same password.
        Assert.Equal(HttpStatusCode.OK, (await OsmeApp.SignInAsync(restarted.Browser(), "system", temporary)).Status);
        Assert.Equal(1L, await database.ScalarAsync<long>("SELECT count(*) FROM core.user_account"));
    }

    [Fact]
    public async Task With_a_person_called_system_the_server_does_not_start()
    {
        await using var database = await TestDatabase.CreateAsync();
        await Osme.Core.Access.CoreSchema.EnsureAsync(database.DataSource);
        await database.AddAccountAsync("system");
        await using var app = new OsmeApp(database.ConnectionString, Repo.Packages);

        var stopped = Assert.ThrowsAny<Exception>(() => app.CreateClient());

        Assert.Contains("reserved for the system account", stopped.ToString());
        Assert.Contains(app.Log.Entries, e =>
            e.Level == Microsoft.Extensions.Logging.LogLevel.Critical && e.Message.StartsWith("Access: start stopped: the username system is reserved"));
        Assert.Equal("system|false", await database.ScalarAsync<string>(
            "SELECT string_agg(username || '|' || is_system, ',') FROM core.user_account"));
    }
}
