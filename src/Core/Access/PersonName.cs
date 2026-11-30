// SPDX-License-Identifier: LGPL-3.0-or-later
using Osme.Core.Documents;

namespace Osme.Core.Access;

/// <summary>
/// The name of a person in three parts. The second surname is optional: not everybody has two.
/// The parts are named by position, not by the custom of a country; what each one is called on
/// screen belongs to the interface.
/// </summary>
public readonly record struct PersonName(string GivenName, string FirstSurname, string? SecondSurname)
{
    public const string GivenNameField = "given_name";
    public const string FirstSurnameField = "first_surname";
    public const string SecondSurnameField = "second_surname";

    /// <summary>Without spaces around each part, and no second surname instead of an empty one.</summary>
    public PersonName Normalized()
    {
        var second = SecondSurname?.Trim();
        return new((GivenName ?? "").Trim(), (FirstSurname ?? "").Trim(), string.IsNullOrEmpty(second) ? null : second);
    }

    /// <summary>The parts in the order a person is called by.</summary>
    public string Full => string.Join(' ', new[] { GivenName, FirstSurname, SecondSurname }.Where(part => !string.IsNullOrEmpty(part)));

    /// <summary>What is wrong with a name already normalized. Each part has the same limit.</summary>
    public void Check(List<FieldError> errors, int maxLength)
    {
        CheckPart(errors, GivenNameField, GivenName, maxLength, required: true);
        CheckPart(errors, FirstSurnameField, FirstSurname, maxLength, required: true);
        CheckPart(errors, SecondSurnameField, SecondSurname ?? "", maxLength, required: false);
    }

    private static void CheckPart(List<FieldError> errors, string field, string value, int maxLength, bool required)
    {
        if (value.Length == 0)
        {
            if (required) errors.Add(new FieldError(field, DocumentValidator.Required));
        }
        else if (value.Length > maxLength) errors.Add(new FieldError(field, DocumentValidator.TooLong, MaxLength: maxLength));
    }
}
