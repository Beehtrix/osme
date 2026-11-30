// SPDX-License-Identifier: LGPL-3.0-or-later
using Npgsql;

// Leaves the database OSME_DB names empty, by dropping it and creating it again: the browser tests
// start from an installation that has no company yet. Everything in that database is lost, so it
// only runs when OSME_E2E_RESET is 1 and refuses any host that is not this machine's own name.
// That is a brake, not a proof: a forwarded port also answers as localhost.

const string name = "OSME_DB";
const string signal = "OSME_E2E_RESET";

// Asked for by name before anything else is looked at: `pnpm e2e` sets it, and nobody empties a
// database by running this by mistake.
if (Environment.GetEnvironmentVariable(signal) != "1")
{
    Console.Error.WriteLine(
        $"Refused: the {signal} environment variable is not set to 1. Without it nothing is emptied; `pnpm e2e` sets it.");
    return 1;
}

// Only from the environment, exactly where the server reads it: emptying a database the server
// would then not find helps no one.
var value = Environment.GetEnvironmentVariable(name);
if (string.IsNullOrWhiteSpace(value))
{
    Console.Error.WriteLine($"Set the {name} environment variable: there is no database to empty. See .env.example.");
    return 1;
}

var target = new NpgsqlConnectionStringBuilder(value);
if (target.Host is not ("localhost" or "127.0.0.1" or "::1"))
{
    Console.Error.WriteLine($"Refused: {name} points at '{target.Host}'. Only a database on this machine is emptied.");
    return 1;
}

if (string.IsNullOrWhiteSpace(target.Database) || target.Database == "postgres")
{
    Console.Error.WriteLine($"Refused: {name} must name a database of its own, not '{target.Database}'.");
    return 1;
}

// A database cannot be dropped from inside itself: the maintenance database does it.
var maintenance = new NpgsqlConnectionStringBuilder(value) { Database = "postgres", Pooling = false };
await using var connection = new NpgsqlConnection(maintenance.ToString());
await connection.OpenAsync();

// A database name cannot travel as a parameter; quoted as an identifier instead.
var database = "\"" + target.Database.Replace("\"", "\"\"") + "\"";
foreach (var sql in new[] { $"DROP DATABASE IF EXISTS {database} WITH (FORCE)", $"CREATE DATABASE {database}" })
{
    await using var command = new NpgsqlCommand(sql, connection);
    await command.ExecuteNonQueryAsync();
}

Console.WriteLine($"Database '{target.Database}' on {target.Host}:{target.Port} is empty.");
return 0;
