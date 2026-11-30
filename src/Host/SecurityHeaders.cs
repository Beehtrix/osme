// SPDX-License-Identifier: LGPL-3.0-or-later
namespace Osme.Host;

/// <summary>
/// What every answer says about itself to the browser: the API, that nothing of it is kept; the
/// interface, what it may load and that it tells no other site where a link came from
/// (change 0-2-1, decision 29).
/// </summary>
public static class SecurityHeaders
{
    /// <summary>
    /// The interface is its own files and nothing else: scripts, styles, fonts and images of this
    /// server, requests to this server, no inline code, no frame around it.
    /// </summary>
    public const string InterfacePolicy =
        "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; "
        + "base-uri 'none'; form-action 'self'; frame-ancestors 'none'";

    public const string ReferrerPolicy = "no-referrer";

    public static void Use(WebApplication app) => app.Use((context, next) =>
    {
        // Set when the answer starts, so they also go on what is answered after a failure.
        context.Response.OnStarting(() =>
        {
            var headers = context.Response.Headers;
            if (context.Request.Path.StartsWithSegments("/api"))
            {
                headers.CacheControl = "no-store";
                return Task.CompletedTask;
            }

            headers.ContentSecurityPolicy = InterfacePolicy;
            headers.XContentTypeOptions = "nosniff";
            headers["Referrer-Policy"] = ReferrerPolicy;
            return Task.CompletedTask;
        });
        return next(context);
    });
}
