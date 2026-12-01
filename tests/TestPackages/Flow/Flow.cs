// SPDX-License-Identifier: LGPL-3.0-or-later
using Osme.Core.Contracts;

[assembly: Package("flow", "1.0.0", Label = "Flow module")]

[assembly: FactoryRole("handler", "Handler", ReadAll = ["order"], Create = ["order"], Update = ["order"], History = ["order"])]
[assembly: FactoryRole("customer", "Customer", ReadOwn = ["order"], Create = ["order"])]

namespace Osme.TestPackages.Flow;

/// <summary>A document with states, a field a state requires and a field that points at an account.</summary>
[Document("Order")]
[State("draft", "Draft", Tone = "info", Initial = true)]
[State("sent", "Sent", Tone = "warning")]
[State("done", "Done", Tone = "success")]
[State("archived", "Archived", Final = true)]
[Transition("draft", "sent", "Send")]
[Transition("sent", "done", "Finish")]
[Transition("done", "sent", "Reopen")]
[Transition("done", "archived", "Archive")]
public sealed class Order
{
    [Field("Title", Required = true)]
    public string Title { get; set; } = "";

    [Field("Outcome", LongText = true, MaxLength = 50, RequiredIn = ["done"])]
    public string? Outcome { get; set; }

    [Field("Owner", Account = true)]
    public string? OwnerId { get; set; }
}
