// SPDX-License-Identifier: LGPL-3.0-or-later
using Osme.Core.Contracts;

[assembly: Package("blind_editor", "1.0.0")]

// Changes notes and reads their history without being able to see any: this package must not load.
[assembly: FactoryRole("editor", "Editor", Update = ["note"], History = ["note"])]

namespace Osme.TestPackages.BlindEditor;

[Document("Note")]
public sealed class Note
{
    [Field("Text", Required = true)]
    public string Text { get; set; } = "";
}
