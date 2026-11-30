// SPDX-License-Identifier: LGPL-3.0-or-later
using System.Net;
using System.Net.Http.Json;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace Osme.Tests;

/// <summary>
/// The server listening for real, over its own encrypted connection
/// (specs/sesion-y-cuentas, "El servidor atiende a la red local solo por conexión cifrada").
/// </summary>
public class ListeningServerTests
{
    /// <summary>The real server on a port of its own, keeping its data in a folder that outlives it.</summary>
    private sealed class Listening : WebApplicationFactory<Program>
    {
        private readonly string _connectionString;
        private readonly string _dataPath;

        public Listening(string connectionString, string dataPath)
        {
            (_connectionString, _dataPath) = (connectionString, dataPath);
            UseKestrel();
        }

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseSetting("OSME_DB", _connectionString);
            builder.UseSetting("Osme:PackagesPath", Repo.Packages);
            builder.UseSetting("Osme:DataPath", _dataPath);
            builder.UseSetting("Osme:Port", "0"); // whichever is free
        }

        /// <summary>The certificate the server showed to the last browser made here.</summary>
        public string? Shown { get; private set; }

        /// <summary>A browser that reaches the server at <paramref name="host"/>, over the network and not in memory.</summary>
        public HttpClient BrowserAt(string host)
        {
            StartServer();
            var port = new Uri(Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()!.Addresses.Single()
                .Replace("[::]", "localhost")).Port;
            var handler = new HttpClientHandler
            {
                // Self-signed: accepted here, as the person does once in the browser.
                ServerCertificateCustomValidationCallback = (_, certificate, _, _) =>
                {
                    Shown = certificate!.GetCertHashString(HashAlgorithmName.SHA256);
                    return true;
                },
            };
            var client = new HttpClient(handler, disposeHandler: true) { BaseAddress = new Uri($"https://{host}:{port}") };
            client.DefaultRequestHeaders.Add("Origin", $"https://{host}:{port}");
            return client;
        }
    }

    private static string NewDataPath() => Path.Combine(Path.GetTempPath(), "osme-data-" + Guid.NewGuid().ToString("N"));

    /// <summary>An address other machines of the network reach this one at; not the one a machine uses for itself.</summary>
    private static string NetworkAddress() =>
        NetworkInterface.GetAllNetworkInterfaces()
            .Where(n => n.OperationalStatus == OperationalStatus.Up && n.NetworkInterfaceType != NetworkInterfaceType.Loopback)
            .SelectMany(n => n.GetIPProperties().UnicastAddresses)
            .Select(a => a.Address)
            .FirstOrDefault(a => a.AddressFamily == AddressFamily.InterNetwork && !IPAddress.IsLoopback(a))
            ?.ToString()
        ?? throw new InvalidOperationException(
            "This test reaches the server at an address of the network, and this machine has no active network interface with an IPv4 address. Connect it to a network and run it again.");

    [Fact]
    public async Task At_its_address_of_the_network_the_server_asks_to_sign_in_and_lets_in_over_an_encrypted_connection()
    {
        await using var database = await TestDatabase.CreateAsync();
        await using (var setup = new OsmeApp(database.ConnectionString, Repo.Packages)) await setup.AdministratorAsync();
        var dataPath = NewDataPath();
        try
        {
            await using var server = new Listening(database.ConnectionString, dataPath);
            using var browser = server.BrowserAt(NetworkAddress());

            // What the interface asks to know which screen to show. The files of the interface are
            // built apart, by pnpm, and the browser tests are the ones that load them.
            var state = await browser.GetFromJsonAsync<System.Text.Json.JsonElement>("/api/session");
            var entered = await OsmeApp.SignInAsync(browser, OsmeApp.AdministratorUsername);

            Assert.Equal("signed_out", state.GetProperty("data").GetProperty("state").GetString());
            Assert.Equal(HttpStatusCode.OK, entered.Status);
            Assert.Equal(OsmeApp.AdministratorUsername, entered.Body.GetProperty("data").GetProperty("account").GetProperty("username").GetString());
            Assert.NotNull(server.Shown);
        }
        finally
        {
            if (Directory.Exists(dataPath)) Directory.Delete(dataPath, recursive: true);
        }
    }

    [Fact]
    public async Task After_a_restart_the_server_shows_the_certificate_the_browser_had_already_accepted()
    {
        await using var database = await TestDatabase.CreateAsync();
        var dataPath = NewDataPath();
        try
        {
            var shown = new List<string?>();
            for (var start = 0; start < 2; start++)
            {
                await using var server = new Listening(database.ConnectionString, dataPath);
                using var browser = server.BrowserAt("localhost");
                using var answer = await browser.GetAsync("/api/session");
                Assert.True(answer.IsSuccessStatusCode);
                shown.Add(server.Shown);
            }

            // A browser warns about a certificate it has not accepted: the same one, no new warning.
            Assert.NotNull(shown[0]);
            Assert.Equal(shown[0], shown[1]);
            using var stored = X509CertificateLoader.LoadPkcs12FromFile(Path.Combine(dataPath, "osme-certificate.pfx"), null);
            Assert.Equal(stored.GetCertHashString(HashAlgorithmName.SHA256), shown[1]);
        }
        finally
        {
            if (Directory.Exists(dataPath)) Directory.Delete(dataPath, recursive: true);
        }
    }
}
