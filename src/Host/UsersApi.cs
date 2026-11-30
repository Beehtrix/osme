// SPDX-License-Identifier: LGPL-3.0-or-later
using System.Text.Json;
using Osme.Core.Access;

namespace Osme.Host;

/// <summary>
/// Accounts, for whoever has the Users view, and the access settings of the installation, for
/// whoever has the Access settings view (change 0-2-1, decisions 3, 10 and 15).
/// </summary>
public sealed class UsersApi(AccountAdministration accounts, CoreSettings settings, AccessLog log)
{
    public void MapRoutes(WebApplication app)
    {
        app.MapGet("/api/users", async (HttpContext context, CancellationToken cancel) =>
            RefuseUsers(context) ?? Api.Ok(await accounts.ListAsync(cancel)));

        // What the users screen offers to assign. Whoever has the Users view may not have the Roles one.
        app.MapGet("/api/users/roles", async (HttpContext context, CancellationToken cancel) =>
            RefuseUsers(context) ?? Api.Ok(await accounts.AssignableRolesAsync(cancel)));

        app.MapPost("/api/users", async (HttpContext context, CancellationToken cancel) =>
        {
            if (RefuseUsers(context) is { } refusal) return refusal;
            if (await AccessApi.ReadObjectAsync(context.Request, cancel) is not { } document) return AccessApi.InvalidBody();
            using (document)
            {
                var body = document.RootElement;
                if (!AccessApi.TryText(body, "username", out var username)
                    || !AccessApi.TryText(body, PersonName.GivenNameField, out var givenName)
                    || !AccessApi.TryText(body, PersonName.FirstSurnameField, out var firstSurname)
                    || !AccessApi.TryText(body, PersonName.SecondSurnameField, out var secondSurname)
                    || !AccessApi.TryText(body, "password", out var password) || !TryRoles(body, out var roles))
                    return AccessApi.InvalidBody();
                return Answer(
                    await accounts.CreateAsync(username ?? "", new PersonName(givenName ?? "", firstSurname ?? "", secondSurname), password ?? "", roles ?? [], AccessApi.ActorOf(context), cancel),
                    StatusCodes.Status201Created);
            }
        });

        app.MapPatch("/api/users/{id}", async (string id, HttpContext context, CancellationToken cancel) =>
        {
            if (RefuseUsers(context) is { } refusal) return refusal;
            if (!Guid.TryParse(id, out var accountId)) return Api.NotFound();
            if (await AccessApi.ReadObjectAsync(context.Request, cancel) is not { } document) return AccessApi.InvalidBody();
            using (document)
            {
                var body = document.RootElement;
                if (!TryRoles(body, out var roles) || !AccessApi.TryFlag(body, "is_active", out var isActive)
                    || !AccessApi.TryFlag(body, "unlock", out var unlock) || !AccessApi.TryText(body, "password", out var password))
                    return AccessApi.InvalidBody();
                return Answer(
                    await accounts.UpdateAsync(accountId, roles, isActive, unlock == true, password, AccessApi.ActorOf(context), cancel),
                    StatusCodes.Status200OK);
            }
        });

        app.MapGet("/api/settings/access", async (HttpContext context, CancellationToken cancel) =>
            RefuseSettings(context) ?? Api.Ok(await SettingsAsync(cancel)));

        app.MapPatch("/api/settings/access", async (HttpContext context, CancellationToken cancel) =>
        {
            if (RefuseSettings(context) is { } refusal) return refusal;
            if (await AccessApi.ReadObjectAsync(context.Request, cancel) is not { } document) return AccessApi.InvalidBody();
            using (document)
            {
                if (!AccessApi.TryFlag(document.RootElement, "allow_multiple_sessions", out var allow) || allow is not { } value)
                    return AccessApi.InvalidBody();

                // Holds from the next sign-in, without restarting: the setting is read every time.
                var actor = AccessApi.ActorOf(context);
                await settings.SetAsync(CoreSettings.AllowMultipleSessions, value, actor.Id, cancel);
                log.Info("{Actor} set allow_multiple_sessions to {Value}", actor.Username, value ? "true" : "false");
                return Api.Ok(await SettingsAsync(cancel));
            }
        });
    }

    private static IResult? RefuseUsers(HttpContext context) => AccessApi.RefuseWithout(context, PermissionCatalog.Users);
    private static IResult? RefuseSettings(HttpContext context) => AccessApi.RefuseWithout(context, PermissionCatalog.AccessSettings);

    private async Task<object> SettingsAsync(CancellationToken cancel) => new
    {
        AllowMultipleSessions = await settings.GetAsync(CoreSettings.AllowMultipleSessions, fallback: true, cancel),
    };

    private static IResult Answer(AccountChange change, int done) => change.Status switch
    {
        AccountChangeStatus.Done => Api.Ok(change.Account!, done),
        AccountChangeStatus.Invalid => Api.Fail(StatusCodes.Status422UnprocessableEntity, "validation", change.Errors),
        AccountChangeStatus.OwnAccount => Api.Fail(StatusCodes.Status409Conflict, "own_account"),
        AccountChangeStatus.LastAdministrator => Api.Fail(StatusCodes.Status409Conflict, "last_administrator"),
        _ => Api.NotFound(),
    };

    /// <summary>The identifiers of the roles as they came; which ones exist is decided later, naming the rest.</summary>
    private static bool TryRoles(JsonElement body, out List<string>? roles)
    {
        roles = null;
        if (!body.TryGetProperty("roles", out var found)) return true;
        if (found.ValueKind != JsonValueKind.Array) return false;

        var read = new List<string>();
        foreach (var item in found.EnumerateArray())
        {
            if (item.ValueKind != JsonValueKind.String) return false;
            read.Add(item.GetString()!);
        }
        roles = read;
        return true;
    }
}
