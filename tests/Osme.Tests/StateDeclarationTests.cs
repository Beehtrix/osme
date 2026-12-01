// SPDX-License-Identifier: LGPL-3.0-or-later
using Osme.Core.Contracts;
using Osme.Core.Documents;

namespace Osme.Tests;

/// <summary>
/// How a document declares its states, what each one requires and a field that points at an
/// account (specs/estados-de-documento and specs/motor-de-documentos; change 0-3-1, decisions 15.4 to 15.6).
/// </summary>
public class StateDeclarationTests
{
    [Document("Order")]
    [State("draft", "Draft", Tone = "info", Initial = true)]
    [State("done", "Done", Tone = "success")]
    [State("archived", "Archived", Final = true)]
    [Transition("draft", "done", "Finish")]
    [Transition("done", "draft", "Reopen")]
    [Transition("done", "archived", "Archive")]
    private sealed class Order
    {
        [Field("Title", Required = true)]
        public string Title { get; set; } = "";

        [Field("Outcome", RequiredIn = ["done", "archived"])]
        public string? Outcome { get; set; }

        [Field("Owner", Account = true)]
        public string? OwnerId { get; set; }
    }

    [Document("Plain")]
    private sealed class Plain
    {
        [Field("Title")]
        public string? Title { get; set; }
    }

    [Fact]
    public void A_document_carries_its_states_the_initial_one_the_final_ones_and_its_transitions()
    {
        var order = DocumentModelBuilder.FromType("sample", typeof(Order));

        Assert.Equal(
            [new StateDescription("draft", "Draft", "info", IsInitial: true), new StateDescription("done", "Done", "success"),
             new StateDescription("archived", "Archived", "neutral", IsFinal: true)],
            order.States);
        Assert.Equal(
            [new TransitionDescription("draft", "done", "Finish"), new TransitionDescription("done", "draft", "Reopen"),
             new TransitionDescription("done", "archived", "Archive")],
            order.Transitions);
    }

    [Fact]
    public void The_state_is_a_field_nobody_captures_shown_in_lists_with_the_tone_of_each_state()
    {
        var order = DocumentModelBuilder.FromType("sample", typeof(Order));

        Assert.Equal(["title", "outcome", "owner_id", "status", "created_at"], order.Fields.Select(f => f.Name));
        var status = order.Fields.Single(f => f.Name == "status");
        Assert.Equal((FieldType.State, true, true, "draft"), (status.Type, status.ReadOnly, status.InList, status.Default));
        Assert.Equal(
            [new FieldOption("draft", "Draft", "info"), new FieldOption("done", "Done", "success"), new FieldOption("archived", "Archived")],
            status.Options);
    }

    [Fact]
    public void A_field_says_which_states_require_it_and_an_account_field_is_its_own_type()
    {
        var order = DocumentModelBuilder.FromType("sample", typeof(Order));

        Assert.Equal(["done", "archived"], order.Fields.Single(f => f.Name == "outcome").RequiredIn);
        Assert.Null(order.Fields.Single(f => f.Name == "title").RequiredIn);
        var owner = order.Fields.Single(f => f.Name == "owner_id");
        Assert.Equal((FieldType.Account, false, false, true), (owner.Type, owner.Required, owner.ReadOnly, owner.InList));
    }

    [Fact]
    public void A_document_without_states_has_none_and_no_state_field()
    {
        var plain = DocumentModelBuilder.FromType("sample", typeof(Plain));

        Assert.Null(plain.States);
        Assert.Null(plain.Transitions);
        Assert.Equal(["title", "created_at"], plain.Fields.Select(f => f.Name));
    }

    [Document("Bad")]
    [State("draft", "Draft")]
    [State("done", "Done")]
    private sealed class NoInitial { }

    [Document("Bad")]
    [State("draft", "Draft", Initial = true)]
    [State("done", "Done", Initial = true)]
    private sealed class TwoInitials { }

    [Document("Bad")]
    [State("draft", "Draft", Initial = true)]
    [State("draft", "Again")]
    private sealed class RepeatedState { }

    [Document("Bad")]
    [State("draft", "Draft", Initial = true)]
    [Transition("draft", "nowhere", "Go")]
    private sealed class TransitionToNowhere { }

    [Document("Bad")]
    [State("draft", "Draft", Initial = true)]
    [Transition("limbo", "draft", "Back")]
    private sealed class TransitionFromNowhere { }

    [Document("Bad")]
    [State("draft", "Draft", Initial = true)]
    [State("done", "Done")]
    [Transition("draft", "done", "Finish")]
    [Transition("draft", "done", "Finish again")]
    private sealed class RepeatedTransition { }

    [Document("Bad")]
    [State("draft", "Draft", Initial = true)]
    [State("done", "Done", Final = true)]
    [Transition("draft", "done", "Finish")]
    [Transition("done", "draft", "Reopen")]
    private sealed class FinalWithAWayOut { }

    [Document("Bad")]
    [State("draft", "Draft", Initial = true, Tone = "purple")]
    private sealed class StateWithUnknownTone { }

    [Document("Bad")]
    [State("In Draft", "Draft", Initial = true)]
    private sealed class StateWithBadValue { }

    [Document("Bad")]
    [State("draft", " ", Initial = true)]
    private sealed class StateWithBlankLabel { }

    [Document("Bad")]
    [Transition("draft", "done", "Finish")]
    private sealed class TransitionsWithoutStates { }

    [Document("Bad")]
    [State("draft", "Draft", Initial = true)]
    private sealed class RequiredInUnknownState
    {
        [Field("Outcome", RequiredIn = ["vanished"])]
        public string? Outcome { get; set; }
    }

    [Document("Bad")]
    private sealed class RequiredInWithoutStates
    {
        [Field("Outcome", RequiredIn = ["done"])]
        public string? Outcome { get; set; }
    }

    [Document("Bad")]
    [State("draft", "Draft", Initial = true)]
    private sealed class DeclaresStatus
    {
        [Field("Status")]
        public string? Status { get; set; }
    }

    [Document("Bad")]
    private sealed class AccountWithOptions
    {
        [Field("Owner", Account = true, Options = ["one"])]
        public string? OwnerId { get; set; }
    }

    [Document("Bad")]
    private sealed class AccountWithoutSuffix
    {
        [Field("Owner", Account = true)]
        public string? Owner { get; set; }
    }

    [Theory]
    [InlineData(typeof(NoInitial), "initial")]
    [InlineData(typeof(TwoInitials), "initial")]
    [InlineData(typeof(RepeatedState), "draft")]
    [InlineData(typeof(TransitionToNowhere), "nowhere")]
    [InlineData(typeof(TransitionFromNowhere), "limbo")]
    [InlineData(typeof(RepeatedTransition), "more than once")]
    [InlineData(typeof(FinalWithAWayOut), "done")]
    [InlineData(typeof(StateWithUnknownTone), "purple")]
    [InlineData(typeof(StateWithBadValue), "In Draft")]
    [InlineData(typeof(StateWithBlankLabel), "label")]
    [InlineData(typeof(TransitionsWithoutStates), "states")]
    [InlineData(typeof(RequiredInUnknownState), "vanished")]
    [InlineData(typeof(RequiredInWithoutStates), "done")]
    [InlineData(typeof(DeclaresStatus), "status")]
    [InlineData(typeof(AccountWithOptions), "account")]
    [InlineData(typeof(AccountWithoutSuffix), "_id")]
    public void A_badly_declared_state_transition_or_account_field_is_refused_saying_what_is_wrong(Type type, string about)
    {
        var refused = Assert.Throws<ArgumentException>(() => DocumentModelBuilder.FromType("sample", type));

        Assert.Contains(about, refused.Message);
        Assert.Contains(type.Name, refused.Message);
    }
}
