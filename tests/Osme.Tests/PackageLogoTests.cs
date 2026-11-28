// SPDX-License-Identifier: LGPL-3.0-or-later
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace Osme.Tests;

/// <summary>
/// What the interface needs to draw its frame: the logo of each package, the package of each
/// document and the name of the company (change 0-2-1, decision 19).
/// </summary>
public class PackageLogoTests
{
    private static async Task<(TestDatabase Database, OsmeApp App, HttpClient Administrator)> StartAsync()
    {
        var database = await TestDatabase.CreateAsync();
        var app = new OsmeApp(database.ConnectionString, Repo.MixedPackages);
        return (database, app, await app.AdministratorAsync());
    }

    [Theory]
    [InlineData("logo", "#074D63")]
    [InlineData("logo-dark", "#FFFFFF")]
    public async Task A_package_serves_its_two_logos_as_images_that_cannot_run_scripts(string file, string ink)
    {
        var (database, app, administrator) = await StartAsync();
        await using var _ = database; await using var __ = app;

        using var response = await administrator.GetAsync($"/api/packages/itdesk/{file}");
        var svg = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("image/svg+xml", response.Content.Headers.ContentType?.MediaType);
        Assert.StartsWith("<svg", svg);
        Assert.Contains(ink, svg);
        Assert.Contains("#1DA6A5", svg); // the accent stays in both
        var policy = string.Join(";", response.Headers.GetValues("Content-Security-Policy"));
        Assert.Contains("default-src 'none'", policy);
        Assert.Contains("sandbox", policy);
        Assert.Equal("nosniff", string.Join("", response.Headers.GetValues("X-Content-Type-Options")));
    }

    [Theory]
    [InlineData("/api/packages/gamma/logo")] // loaded, brings no logo
    [InlineData("/api/packages/gamma/logo-dark")]
    [InlineData("/api/packages/core/logo")] // the core is not a folder of packages
    [InlineData("/api/packages/nothing/logo")]
    [InlineData("/api/packages/itdesk/logo.svg")]
    [InlineData("/api/packages/itdesk/Osme.Modules.ItDesk.dll")]
    [InlineData("/api/packages/..%2Fitdesk/logo")]
    [InlineData("/api/packages/itdesk/..%2Flogo")]
    public async Task What_is_not_a_logo_of_a_loaded_package_is_not_found(string url)
    {
        var (database, app, administrator) = await StartAsync();
        await using var _ = database; await using var __ = app;

        using var response = await administrator.GetAsync(url);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("""{"ok":false,"data":null,"error":{"code":"not_found","fields":null}}""", body.GetRawText());
    }

    [Fact]
    public async Task Without_a_session_no_logo_is_served()
    {
        var (database, app, _) = await StartAsync();
        await using var __ = database; await using var ___ = app;

        var response = await ApiTests.Send(app.Browser(), HttpMethod.Get, "/api/packages/itdesk/logo");

        Assert.Equal((HttpStatusCode.Unauthorized, "unauthenticated"),
            (response.Status, response.Body.GetProperty("error").GetProperty("code").GetString()));
    }

    [Fact]
    public async Task The_list_of_packages_says_the_visible_name_of_each_and_whether_it_has_a_logo()
    {
        var (database, app, administrator) = await StartAsync();
        await using var _ = database; await using var __ = app;

        var packages = (await ApiTests.Send(administrator, HttpMethod.Get, "/api/packages")).Body.GetProperty("data");

        Assert.Equal(
            """
            [{"name":"core","version":"0.1.0","label":"core","hasLogo":false},
            {"name":"gamma","version":"1.0.0","label":"Gamma module","hasLogo":false},
            {"name":"itdesk","version":"0.1.0","label":"TI interno","hasLogo":true}]
            """.ReplaceLineEndings(""),
            packages.GetRawText());
    }

    [Fact]
    public async Task The_list_of_documents_says_the_package_of_each_so_the_interface_can_group_them()
    {
        var (database, app, administrator) = await StartAsync();
        await using var _ = database; await using var __ = app;

        var documents = (await ApiTests.Send(administrator, HttpMethod.Get, "/api/meta")).Body.GetProperty("data");

        Assert.Equal(
            ["gamma.job|gamma", "gamma.report|gamma", "itdesk.ticket|itdesk"],
            documents.EnumerateArray()
                .Select(d => $"{d.GetProperty("key").GetString()}|{d.GetProperty("package").GetString()}").Order(StringComparer.Ordinal));
    }

    [Fact]
    public async Task The_session_says_the_name_of_the_company()
    {
        var (database, app, administrator) = await StartAsync();
        await using var _ = database; await using var __ = app;

        var state = (await ApiTests.Send(administrator, HttpMethod.Get, "/api/session")).Body.GetProperty("data");

        Assert.Equal("Acme", state.GetProperty("company").GetProperty("name").GetString());
    }
}
