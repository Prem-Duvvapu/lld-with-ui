export default {
  "title": "Peers coordinate through a form protocol",
  "summary": "Both peers originate events; ReviewForm owns the rule and directs peer updates.",
  "classes": [
    {
      "name": "FormMediator",
      "kind": "public interface",
      "source": "mediator/FormMediator.java",
      "description": "Mediator protocol: explicit peer events rather than a client-only facade.",
      "fields": [],
      "methods": [
        "+ changed(sender: TextField, text: String): void",
        "+ clicked(sender: SubmitButton): void"
      ]
    },
    {
      "name": "ReviewForm",
      "kind": "public final class",
      "source": "mediator/ReviewForm.java",
      "description": "Concrete mediator: accepts only its own peers and coordinates submission state.",
      "fields": [
        "- field: TextField {final}",
        "- button: SubmitButton {final}",
        "- lastSubmitted: String"
      ],
      "methods": [
        "+ field(): TextField",
        "+ button(): SubmitButton",
        "+ lastSubmitted(): String",
        "+ changed(sender: TextField, text: String): void",
        "+ clicked(sender: SubmitButton): void"
      ]
    },
    {
      "name": "TextField",
      "kind": "public final class",
      "source": "mediator/TextField.java",
      "description": "Colleague: sends edits to its mediator and exposes read-only text.",
      "fields": [
        "- mediator: FormMediator {final}",
        "- text: String"
      ],
      "methods": [
        "+ TextField(mediator: FormMediator)",
        "+ edit(text: String): void",
        "+ text(): String",
        "~ display(text: String): void"
      ]
    },
    {
      "name": "SubmitButton",
      "kind": "public final class",
      "source": "mediator/SubmitButton.java",
      "description": "Colleague: sends clicks to the mediator, which controls enabled state.",
      "fields": [
        "- mediator: FormMediator {final}",
        "- enabled: boolean"
      ],
      "methods": [
        "+ SubmitButton(mediator: FormMediator)",
        "+ click(): void",
        "+ enabled(): boolean",
        "~ enable(enabled: boolean): void"
      ]
    }
  ],
  "relationships": [
    {
      "to": "FormMediator",
      "kind": "Realization",
      "explanation": "The concrete form implements both event operations.",
      "multiplicity": "Each form implements 1 protocol.",
      "navigation": "ReviewForm realizes FormMediator.",
      "from": "ReviewForm"
    },
    {
      "to": "FormMediator",
      "kind": "Association",
      "explanation": "The field retains only the mediator, never a SubmitButton reference.",
      "multiplicity": "Each field → 1 mediator; a mediator may be supplied to 0..* fields, but ReviewForm accepts only its own.",
      "navigation": "Field → mediator.",
      "from": "TextField"
    },
    {
      "to": "FormMediator",
      "kind": "Association",
      "explanation": "The button delegates a click rather than directly clearing a field.",
      "multiplicity": "Each button → 1 mediator; ReviewForm accepts only its own button.",
      "navigation": "Button → mediator.",
      "from": "SubmitButton"
    },
    {
      "to": "TextField",
      "kind": "Association",
      "explanation": "The form creates, retains and recognizes its registered field by identity.",
      "multiplicity": "Each form → 1 registered field.",
      "navigation": "Form → field for reads and package-level display updates.",
      "from": "ReviewForm"
    },
    {
      "to": "SubmitButton",
      "kind": "Association",
      "explanation": "The form retains the registered button and controls its state.",
      "multiplicity": "Each form → 1 registered button.",
      "navigation": "Form → button for enabled reads and updates.",
      "from": "ReviewForm"
    }
  ],
  "notes": [
    "This curated view omits PlainForm’s direct peers and demo plumbing; both alternatives are displayed as canonical Java.",
    "Identity validation is a local protocol boundary, not authentication. Package-private updates are accessible to other code in the same package.",
    "Both directions exist through different declared types: peers retain FormMediator while ReviewForm retains concrete peers. No listener registry or lifecycle teardown is implemented.",
    "All calls and peers are thread-confined. Final references do not make the mutable coordinated state safe for concurrent callers."
  ]
};
