export default {
  "title": "Grammar nodes interpreted against a Boolean context",
  "summary": "Variable is terminal; And, Or and Not are recursive nonterminals. Child references represent syntax, and the supplied Context gives names meaning.",
  "classes": [
    {
      "name": "Expression",
      "kind": "public sealed interface",
      "source": "interpreter/Expression.java",
      "description": "AbstractExpression protocol for the constructor-based Boolean grammar.",
      "fields": [],
      "methods": [
        "+ evaluate(context: Context): boolean",
        "+ describe(): String"
      ]
    },
    {
      "name": "Context",
      "kind": "public final class",
      "source": "interpreter/Context.java",
      "description": "Snapshots Boolean bindings; missing names throw only when read.",
      "fields": [
        "- values: Map<String, Boolean> {final}"
      ],
      "methods": [
        "+ Context(values: Map<String, Boolean>)",
        "+ read(name: String): boolean"
      ]
    },
    {
      "name": "Variable",
      "kind": "public record",
      "source": "interpreter/Variable.java",
      "description": "TerminalExpression validates an identifier and reads its binding from Context.",
      "fields": [
        "- name: String {final}"
      ],
      "methods": [
        "+ Variable(name: String)",
        "+ name(): String",
        "~ requireName(name: String): void {static}",
        "+ evaluate(context: Context): boolean",
        "+ describe(): String"
      ]
    },
    {
      "name": "And",
      "kind": "public record",
      "source": "interpreter/And.java",
      "description": "NonterminalExpression. Binary conjunction: false left skips right. describe always renders all children.",
      "fields": [
        "- left: Expression {final}",
        "- right: Expression {final}"
      ],
      "methods": [
        "+ And(left: Expression, right: Expression)",
        "+ left(): Expression",
        "+ right(): Expression",
        "+ evaluate(context: Context): boolean",
        "+ describe(): String"
      ]
    },
    {
      "name": "Or",
      "kind": "public record",
      "source": "interpreter/Or.java",
      "description": "NonterminalExpression. Binary disjunction: true left skips right. describe always renders all children.",
      "fields": [
        "- left: Expression {final}",
        "- right: Expression {final}"
      ],
      "methods": [
        "+ Or(left: Expression, right: Expression)",
        "+ left(): Expression",
        "+ right(): Expression",
        "+ evaluate(context: Context): boolean",
        "+ describe(): String"
      ]
    },
    {
      "name": "Not",
      "kind": "public record",
      "source": "interpreter/Not.java",
      "description": "NonterminalExpression. Unary negation: evaluates its one child once. describe always renders all children.",
      "fields": [
        "- child: Expression {final}"
      ],
      "methods": [
        "+ Not(child: Expression)",
        "+ child(): Expression",
        "+ evaluate(context: Context): boolean",
        "+ describe(): String"
      ]
    }
  ],
  "relationships": [
    {
      "from": "Variable",
      "to": "Expression",
      "kind": "Realization",
      "explanation": "Variable implements the evaluate and describe expression protocol.",
      "multiplicity": "Realization relates types rather than object counts.",
      "navigation": "Dashed line and hollow triangle point to Expression."
    },
    {
      "from": "And",
      "to": "Expression",
      "kind": "Realization",
      "explanation": "And implements the evaluate and describe expression protocol.",
      "multiplicity": "Realization relates types rather than object counts.",
      "navigation": "Dashed line and hollow triangle point to Expression."
    },
    {
      "from": "Or",
      "to": "Expression",
      "kind": "Realization",
      "explanation": "Or implements the evaluate and describe expression protocol.",
      "multiplicity": "Realization relates types rather than object counts.",
      "navigation": "Dashed line and hollow triangle point to Expression."
    },
    {
      "from": "Not",
      "to": "Expression",
      "kind": "Realization",
      "explanation": "Not implements the evaluate and describe expression protocol.",
      "multiplicity": "Realization relates types rather than object counts.",
      "navigation": "Dashed line and hollow triangle point to Expression."
    },
    {
      "from": "And",
      "to": "Expression",
      "kind": "Association",
      "explanation": "And retains two ordered child-expression references. Nodes may be shared; exclusive ownership is not enforced.",
      "multiplicity": "Exactly 2 child positions; both may refer to one object per node. A child may have 0..* incoming references.",
      "navigation": "And → child Expression; no parent link is stored."
    },
    {
      "from": "Or",
      "to": "Expression",
      "kind": "Association",
      "explanation": "Or retains two ordered child-expression references. Nodes may be shared; exclusive ownership is not enforced.",
      "multiplicity": "Exactly 2 child positions; both may refer to one object per node. A child may have 0..* incoming references.",
      "navigation": "Or → child Expression; no parent link is stored."
    },
    {
      "from": "Not",
      "to": "Expression",
      "kind": "Association",
      "explanation": "Not retains one child expression. Nodes may be shared; exclusive ownership is not enforced.",
      "multiplicity": "Exactly 1 child per node. A child may have 0..* incoming references.",
      "navigation": "Not → child Expression; no parent link is stored."
    },
    {
      "from": "Variable",
      "to": "Context",
      "kind": "Dependency",
      "explanation": "evaluate uses the supplied context for one binding lookup and retains no context reference.",
      "multiplicity": "One supplied context per evaluation; no retained multiplicity is asserted.",
      "navigation": "Variable → Context.read(name)."
    },
    {
      "from": "Context",
      "to": "Variable",
      "kind": "Dependency",
      "explanation": "Context reuses the package-visible identifier validator for supplied binding names. It creates and retains no Variable objects.",
      "multiplicity": "Static helper use asserts no instance count.",
      "navigation": "Context → Variable.requireName(name)."
    }
  ],
  "notes": [
    "The demo, JDK Map implementation, implicit record methods and Expression-to-Context signature dependency are omitted from this curated view. Generated record accessors correspond to the displayed components.",
    "Realization expresses implements; the separate associations show retained child links. Shared nodes are permitted, so the model claims no exclusive composition lifetime.",
    "describe renders every child, while And/Or evaluate can skip a right subtree. Connector selection is not an interpreter or a runtime trace.",
    "The grammar is constructor-based and sealed. No parser, text round trip, mutable child editing, depth budget, numerical arithmetic or general scripting is implemented."
  ]
};
