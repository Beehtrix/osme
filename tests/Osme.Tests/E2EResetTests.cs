// SPDX-License-Identifier: LGPL-3.0-or-later
using System.Diagnostics;

namespace Osme.Tests;

/// <summary>The tool that empties the database for the browser tests (change 0-2-1, decisions 26 and 29).</summary>
public class E2EResetTests
{
    [Theory]
    [InlineData(null)]
    [InlineData("0")]
    [InlineData("true")]
    public async Task Without_the_signal_set_to_1_the_tool_refuses_before_looking_at_any_database(string? signal)
    {
        // Built next to these tests, with the same configuration and framework.
        var tests = AppContext.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar);
        var tool = Path.Combine(tests.Replace("Osme.Tests", "Osme.E2E.Reset"), "Osme.E2E.Reset.dll");
        var start = new ProcessStartInfo("dotnet") { RedirectStandardError = true, RedirectStandardOutput = true };
        start.ArgumentList.Add(tool);
        // No database is named: were the signal not asked first, the refusal would be about that.
        start.Environment.Remove("OSME_DB");
        start.Environment.Remove("OSME_E2E_RESET");
        if (signal is not null) start.Environment["OSME_E2E_RESET"] = signal;

        using var process = Process.Start(start)!;
        var said = await process.StandardError.ReadToEndAsync();
        await process.WaitForExitAsync();

        Assert.Equal(1, process.ExitCode);
        Assert.Contains("OSME_E2E_RESET", said);
        Assert.DoesNotContain("OSME_DB", said);
    }
}
