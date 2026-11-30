// SPDX-License-Identifier: LGPL-3.0-or-later
using Osme.Core.Access;

namespace Osme.Tests;

public class InitialSetupTests
{
    private const string Password = AccessDatabase.Password;

    /// <summary>The initial setup as the system account does it; the account is created with the first one.</summary>
    private sealed class SetupBySystem(AccessDatabase access)
    {
        private readonly InitialSetup _setup = new(access.Database.DataSource, access.Clock);
        private readonly Lazy<Task<Guid>> _system = new(access.SystemAsync);

        public Task<bool> IsDoneAsync() => _setup.IsDoneAsync();

        public async Task<SetupResult> RunAsync(string companyName, PersonName name, string username, string password) =>
            await _setup.RunAsync(companyName, name, username, password, await _system.Value);
    }

    private static SetupBySystem SetupOf(AccessDatabase access) => new(access);

    // Companies, accounts of people and their role assignments: the system account is not counted.
    private static Task<string?> RowsAsync(AccessDatabase access) => access.Database.ScalarAsync<string>("""
        SELECT (SELECT count(*) FROM core.company) || ' ' || (SELECT count(*) FROM core.user_account WHERE NOT is_system)
            || ' ' || (SELECT count(*) FROM core.role_user_account ru JOIN core.user_account u ON u.id = ru.user_account_id WHERE NOT u.is_system)
        """);

    [Fact]
    public async Task An_empty_installation_is_not_set_up_and_a_complete_setup_creates_company_and_administrator()
    {
        await using var access = await AccessDatabase.CreateAsync();
        var setup = SetupOf(access);
        Assert.False(await setup.IsDoneAsync());

        var result = await setup.RunAsync("  Acme S.A.  ", new PersonName("  María ", " López ", "  Ruiz "), " MLopez ", Password);

        Assert.Equal(SetupStatus.Done, result.Status);
        Assert.True(await setup.IsDoneAsync());
        Assert.Equal("1 1 1", await RowsAsync(access));
        Assert.Equal("Acme S.A.", await access.Database.ScalarAsync<string>("SELECT name FROM core.company"));
        Assert.Equal("mlopez|María|López|Ruiz|true|false", await access.Database.ScalarAsync<string>("""
            SELECT concat_ws('|', username, given_name, first_surname, second_surname, is_active::text, must_change_password::text)
            FROM core.user_account WHERE NOT is_system
            """));
        Assert.Equal(result.UserAccountId, await access.Database.ScalarAsync<Guid>("SELECT id FROM core.user_account WHERE NOT is_system"));
    }

    [Fact]
    public async Task The_account_gets_the_administrator_role_and_can_sign_in_with_its_password()
    {
        await using var access = await AccessDatabase.CreateAsync();

        var result = await SetupOf(access).RunAsync("Acme", María, "mlopez", Password);

        Assert.Equal(CoreSchema.AdministratorRole, await access.Database.ScalarAsync<string>("""
            SELECT r.origin FROM core.role_user_account ru JOIN core.role r ON r.id = ru.role_id
            WHERE ru.user_account_id = (SELECT id FROM core.user_account WHERE NOT is_system)
            """));
        Assert.Equal(result.UserAccountId, (await access.SignIn.SignInAsync("mlopez", Password))?.UserAccountId);
        Assert.StartsWith("$argon2id$", await access.Database.ScalarAsync<string>("SELECT password_hash FROM core.user_account WHERE NOT is_system"));
    }

    [Fact]
    public async Task The_company_the_account_and_its_role_name_the_system_account_as_their_author()
    {
        await using var access = await AccessDatabase.CreateAsync();

        var result = await SetupOf(access).RunAsync("Acme", María, "mlopez", Password);

        var id = (await access.SystemAsync()).ToString();
        Assert.NotEqual(result.UserAccountId.ToString(), id);
        Assert.Equal($"{id} {id} {id} {id} {id}", await access.Database.ScalarAsync<string>("""
            SELECT c.created_by || ' ' || c.updated_by || ' ' || u.created_by || ' ' || u.updated_by || ' ' || ru.created_by
            FROM core.company c, core.user_account u JOIN core.role_user_account ru ON ru.user_account_id = u.id
            WHERE NOT u.is_system
            """));
    }

    [Fact]
    public async Task A_second_setup_is_refused_and_changes_nothing()
    {
        await using var access = await AccessDatabase.CreateAsync();
        var setup = SetupOf(access);
        await setup.RunAsync("Acme", María, "mlopez", Password);

        var second = await setup.RunAsync("Other", new PersonName("Someone", "Else", null), "other", Password);

        Assert.Equal(SetupStatus.AlreadyDone, second.Status);
        Assert.Equal("1 1 1", await RowsAsync(access));
        Assert.Equal("Acme|mlopez", await access.Database.ScalarAsync<string>(
            "SELECT c.name || '|' || u.username FROM core.company c, core.user_account u WHERE NOT u.is_system"));
    }

    [Fact]
    public async Task A_second_setup_is_refused_even_when_its_data_is_invalid()
    {
        await using var access = await AccessDatabase.CreateAsync();
        var setup = SetupOf(access);
        await setup.RunAsync("Acme", María, "mlopez", Password);

        Assert.Equal(SetupStatus.AlreadyDone, (await setup.RunAsync("", Nobody, "", "")).Status);
    }

    [Fact]
    public async Task A_password_that_breaks_the_rules_is_refused_naming_each_rule_and_nothing_is_created()
    {
        await using var access = await AccessDatabase.CreateAsync();
        var setup = SetupOf(access);

        var result = await setup.RunAsync("Acme", María, "mlopez", "abcdefg");

        Assert.Equal(SetupStatus.Invalid, result.Status);
        Assert.Equal(
            [("password", "too_short"), ("password", "missing_uppercase"), ("password", "missing_digit"), ("password", "missing_symbol")],
            result.Errors.Select(e => (e.Field, e.Code)));
        Assert.Equal("0 0 0", await RowsAsync(access));
        Assert.False(await setup.IsDoneAsync());
    }

    private static readonly PersonName María = new("María", "López", null);
    private static readonly PersonName Nobody = new("", "", null);

    // One character over the limit of each part of a name.
    private const string LongPart =
        "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";

    public static TheoryData<string, string, string, string, string> Rejections() => new()
    {
        { "", "María", "mlopez", "company_name", "required" },
        { "   ", "María", "mlopez", "company_name", "required" },
        { new string('x', 201), "María", "mlopez", "company_name", "too_long" },
        { "Acme", " ", "mlopez", "given_name", "required" },
        { "Acme", new string('x', 101), "mlopez", "given_name", "too_long" },
        { "Acme", "María", "", "username", "too_short" },
        { "Acme", "María", "ml", "username", "too_short" },
        { "Acme", "María", new string('a', 51), "username", "too_long" },
        { "Acme", "María", "m lopez", "username", "invalid_format" },
        { "Acme", "María", " m ", "username", "too_short" },
        { "Acme", "María", "maría", "username", "invalid_format" },
        { "Acme", "María", "m@lopez", "username", "invalid_format" },
        { "Acme", "María", "system", "username", "reserved" },
        { "Acme", "María", " System ", "username", "reserved" },
    };

    [Theory]
    [MemberData(nameof(Rejections))]
    public async Task Names_and_username_outside_the_rules_are_refused_naming_the_field(
        string company, string givenName, string username, string field, string code)
    {
        await using var access = await AccessDatabase.CreateAsync();

        var result = await SetupOf(access).RunAsync(company, new PersonName(givenName, "López", null), username, Password);

        Assert.Equal(SetupStatus.Invalid, result.Status);
        Assert.Equal([(field, code)], result.Errors.Select(e => (e.Field, e.Code)));
        Assert.Equal("0 0 0", await RowsAsync(access));
    }

    [Theory]
    [InlineData(" ", null, "first_surname", "required")]
    [InlineData("", "Ruiz", "first_surname", "required")]
    [InlineData(LongPart, null, "first_surname", "too_long")]
    [InlineData("López", LongPart, "second_surname", "too_long")]
    public async Task Surnames_outside_the_rules_are_refused_naming_the_part(string first, string? second, string field, string code)
    {
        await using var access = await AccessDatabase.CreateAsync();

        var result = await SetupOf(access).RunAsync("Acme", new PersonName("María", first, second), "mlopez", Password);

        Assert.Equal(SetupStatus.Invalid, result.Status);
        Assert.Equal([(field, code)], result.Errors.Select(e => (e.Field, e.Code)));
        Assert.Equal("0 0 0", await RowsAsync(access));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public async Task The_second_surname_is_optional_and_a_blank_one_is_stored_as_none(string? second)
    {
        await using var access = await AccessDatabase.CreateAsync();

        var result = await SetupOf(access).RunAsync("Acme", new PersonName("María", "López", second), "mlopez", Password);

        Assert.Equal(SetupStatus.Done, result.Status);
        Assert.True(await access.Database.ScalarAsync<bool>("SELECT second_surname IS NULL FROM core.user_account WHERE NOT is_system"));
    }

    [Fact]
    public async Task Names_at_the_limit_and_a_username_with_every_allowed_character_are_accepted()
    {
        await using var access = await AccessDatabase.CreateAsync();

        // The limit is measured once trimmed.
        var result = await SetupOf(access).RunAsync(
            " " + new string('x', 200) + " ",
            new PersonName(" " + new string('y', 100) + " ", new string('y', 100), new string('y', 100)), "a.b-c_9", Password);

        Assert.Equal(SetupStatus.Done, result.Status);
    }

    [Fact]
    public async Task Every_broken_field_is_reported_at_once()
    {
        await using var access = await AccessDatabase.CreateAsync();

        var result = await SetupOf(access).RunAsync("", Nobody, "x", "Abcdef1");

        Assert.Equal(
            [("company_name", "required"), ("given_name", "required"), ("first_surname", "required"), ("username", "too_short"),
             ("password", "too_short"), ("password", "missing_symbol")],
            result.Errors.Select(e => (e.Field, e.Code)));
    }

    [Fact]
    public async Task Two_setups_at_the_same_time_leave_one_company_and_one_administrator()
    {
        await using var access = await AccessDatabase.CreateAsync();
        var setup = SetupOf(access);

        var results = await Task.WhenAll(Enumerable.Range(0, 8).Select(i =>
            Task.Run(() => setup.RunAsync($"Company {i}", new PersonName($"Person {i}", "Test", null), $"user{i}", Password))));

        Assert.Single(results, r => r.Status == SetupStatus.Done);
        Assert.Equal(7, results.Count(r => r.Status == SetupStatus.AlreadyDone));
        Assert.Equal("1 1 1", await RowsAsync(access));
    }
}
