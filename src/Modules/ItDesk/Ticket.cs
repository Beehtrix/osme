// SPDX-License-Identifier: LGPL-3.0-or-later
using Osme.Core.Contracts;

[assembly: Package("itdesk", "0.1.0", Label = "TI interno")]

// Factory roles: created the first time the module loads, and from then on edited like any other.
[assembly: FactoryRole("technician", "Técnico de sistemas", ReadAll = ["ticket"], Create = ["ticket"])]
[assembly: FactoryRole("requester", "Solicitante", ReadOwn = ["ticket"], Create = ["ticket"])]

namespace Osme.Modules.ItDesk;

[Document("Ticket", PluralLabel = "Tickets", Description = "Lo que se le ha pedido a TI.", Icon = "ticket")]
public sealed class Ticket
{
    public const int TitleMaxLength = 200;
    public const int DescriptionMaxLength = 10_000;

    [Field("Título", Required = true, MaxLength = TitleMaxLength)]
    public string Title { get; set; } = "";

    [Field("Descripción", LongText = true, MaxLength = DescriptionMaxLength)]
    public string? Description { get; set; }

    [Field("Prioridad", Required = true, Options = ["low", "normal", "high"],
        OptionLabels = ["Baja", "Normal", "Alta"], OptionTones = ["info", "warning", "danger"], Default = "normal")]
    public string Priority { get; set; } = "normal";
}
