import classModel from '../class-models/interpreter';
import source0 from '../examples/interpreter/Expression.java?raw';
import source1 from '../examples/interpreter/Context.java?raw';
import source2 from '../examples/interpreter/Variable.java?raw';
import source3 from '../examples/interpreter/And.java?raw';
import source4 from '../examples/interpreter/Or.java?raw';
import source5 from '../examples/interpreter/Not.java?raw';
import source6 from '../examples/interpreter/InterpreterDemo.java?raw';
import output from '../examples/interpreter-output.txt?raw';
import snapshots from '../examples/interpreter-snapshots.json';

export default {
  "id": "interpreter",
  "summary": "Define a tiny Boolean grammar as an object syntax tree and interpret it against immutable contexts. Trace terminal lookup, recursive operators and short-circuit behavior without claiming to parse text.",
  "prerequisites": "Composite: leaves and recursive operators share a protocol. Interpreter adds a grammar and a precise meaning for each production; recursion alone is not enough.",
  "objectives": [
    "Execute a fixed Boolean expression first, then justify representing changeable policy syntax as objects.",
    "Map grammar productions to terminal/nonterminal roles and interpret nested syntax against a context.",
    "Separate construction validation, missing bindings, short-circuit evaluation and complete diagnostic descriptions."
  ],
  "problem": "An event desk initially admits someone when (paid OR invited) AND NOT blocked. One Boolean expression is enough. Later different desks configure different combinations of the same facts, and the program must retain those combinations as reusable policy objects. We need a small, explicit language rather than a new Java method for every combination. The lesson constructs an abstract syntax tree directly; no text input, tokenizer, precedence parser, eval facility, script execution or authorization security boundary is implemented.",
  "explanation": [
    {
      "title": "Run ordinary code before introducing a language",
      "text": "InterpreterDemo first executes (paid || invited) && !blocked with true, false and false, yielding true before creating any AST nodes. Keep that expression for one fixed policy; Strategy or an ordinary function may also be enough for a few named policies. An object grammar becomes useful when combinations themselves are domain data that clients construct, retain and interpret repeatedly. The protocol and classes are a cost, not an automatic improvement over Boolean operators."
    },
    {
      "title": "Specify the complete small grammar",
      "text": "The productions are E ::= Variable(name) | And(E,E) | Or(E,E) | Not(E). name must match [A-Za-z][A-Za-z0-9_]* exactly, with case-sensitive lookup and no stripping. Variable is a terminal expression: its name is data, not another expression child. And and Or each have exactly two children; Not has exactly one. Java constructors build the AST and enforce those arities through signatures, while null children reject construction. There are no literal, comparison, numeric or repetition productions. Parenthesized describe strings show the authored tree; they are diagnostic text, not a supported parse/save format."
    },
    {
      "title": "Map Interpreter roles to executable objects",
      "text": "Expression is AbstractExpression, defining evaluate(Context) and describe(). Variable is TerminalExpression; its interpretation reads one Boolean binding. And, Or and Not are NonterminalExpressions that interpret child expressions recursively and combine their results. Context snapshots the input name-to-Boolean environment. InterpreterDemo is Client: it chooses the AST and contexts. The AST represents syntax and each node supplies meaning; Context contains facts, not the grammar. This is narrower than implementing a compiler or a general-purpose programming language."
    },
    {
      "title": "Evaluate the nested sentence",
      "text": "The tree And(Or(Variable(\"paid\"), Variable(\"invited\")), Not(Variable(\"blocked\"))) represents the initial policy. In the first context paid is true, so Or does not read invited. And then evaluates Not; blocked is false, so Not returns true and And returns true. In the changed context blocked is true, making Not false and the final result false. The same tree produces both results because interpretation depends on its explicit environment. Evaluation returns a primitive Boolean value and writes neither the context nor the syntax."
    },
    {
      "title": "Keep validation and short-circuit semantics separate",
      "text": "All node constructors validate syntax shape immediately, including branches that might later be skipped. And evaluates left then evaluates right only when left is true. Or evaluates left then evaluates right only when left is false. Not always evaluates its child once. A reached Variable with no binding throws IllegalArgumentException, rather than treating absence as false or unknown. Thus Or(paid,missing) succeeds when paid is true, while Or(missing,paid) throws even with paid=true. A skipped valid variable need not be bound, but a malformed variable name or null subtree cannot be hidden by short-circuiting. Every node rejects a null Context when evaluated."
    },
    {
      "title": "Describe the whole AST without claiming an execution trace",
      "text": "describe recursively visits all authored nodes, even when evaluation would skip a subtree. The example description (paid OR missing) contains missing while interpretation succeeds without reading it. Describing a variable does not query Context or prove its binding exists. The Feature Flag mapping similarly preserves all configured nodes in describe while AND/OR interpretation short-circuits. A full diagnostic description and an execution trace answer different questions; do not infer which facts were read from the description alone."
    },
    {
      "title": "Make snapshot, sharing and resource limits precise",
      "text": "Context validates names and uses Map.copyOf, rejecting null maps and null Boolean values and copying membership. Mutating the caller’s map later cannot change a saved Context; use a new Context to see new facts. The AST records retain nonnull immutable child objects and expose their references through generated accessors. Shared subexpressions are permitted and are evaluated per reached occurrence; there is no result cache. Sealed implementations and bottom-up construction prevent ordinary API clients from introducing mutable custom nodes or cycles. Evaluation has no arithmetic overflow because it uses only Boolean operations, but very deep trees can exhaust the stack and shared paths can amplify work. No depth, size, request or time budget is enforced. Built-in trees and contexts have no mutable evaluation state and can be shared after safe publication; this is not a guarantee for an extended open expression family or concurrently mutated input maps during construction."
    },
    {
      "title": "Compare Interpreter with Composite, Visitor and larger languages",
      "text": "Composite explains the recursive child structure. Interpreter additionally assigns a grammar production and evaluation rule to each node against Context; a task tree with sums is not automatically a targeting language. Visitor could externalize an operation over stable node kinds using accept/visit, but this AST keeps interpretation inside each node and has no such double dispatch. Adding a grammar production requires a node, the sealed permits list and client construction support; it may also affect every external analysis. For rich syntax, precedence, diagnostics, untrusted input or many language tools, consider a parser and dedicated compiler/interpreter infrastructure. This tiny constructor-based AST provides none of those facilities."
    }
  ],
  "visual": {
    "title": "One syntax tree interpreted in explicit contexts",
    "summary": "Recorded Java results · descriptions include skipped syntax · selecting a step does not run Java",
    snapshots
  },
  "run": "javac --release 17 -d out interpreter/Expression.java interpreter/Context.java interpreter/Variable.java interpreter/And.java interpreter/Or.java interpreter/Not.java interpreter/InterpreterDemo.java\njava -cp out com.lld.learning.examples.interpreter.InterpreterDemo",
  "quiz": {
    "prompt": "Context contains ready=true and no binding for absent. Let a = Or(ready,absent) and b = And(Not(ready),absent), using Variable nodes. What are a.evaluate, b.evaluate and a.describe?",
    "options": [
      {
        "id": "skip",
        "text": "true; false; (ready OR absent)",
        "correct": true,
        "feedback": "Correct. OR skips absent after true; AND skips absent after Not(ready) returns false. describe still renders both authored children and never looks up a binding."
      },
      {
        "id": "strict",
        "text": "Both evaluations throw because every mentioned variable must be bound",
        "feedback": "Syntax validates at construction, but bindings are read only when interpretation reaches a Variable. Both of these right branches are skipped; there is no eager whole-tree binding precheck."
      },
      {
        "id": "description",
        "text": "true; false; ready",
        "feedback": "The Boolean results are right, but describe is a full structural rendering. It neither optimizes the tree nor removes a child merely because one context skips it."
      },
      {
        "id": "not",
        "text": "true; true; (ready OR absent)",
        "feedback": "Not(ready) returns false when ready=true. AND stops at that false value, so b is false; Not does not make an absent right child true."
      }
    ]
  },
  "exercise": "Create an independent parcel-routing language with grammar Route ::= Destination(code) | WeightAtMost(grams) | Both(Route,Route) | Either(Route,Route). Destination matches an exact nonblank code; WeightAtMost accepts a nonnegative int threshold. RouteContext snapshots an exact destination string and a nonnegative int weight. Each terminal returns a Boolean, Both and Either evaluate left-to-right with short-circuit behavior, and describe renders the entire AST. Construct trees directly: no parser, shipping or resource reservation. First execute an ordinary fixed predicate, then model Either(Both(Destination(\"IN\"),WeightAtMost(500)),Destination(\"NP\")). State null, significant whitespace, boundary and sharing policies explicitly; do not reuse the lesson’s variable/missing-binding mechanism.",
  "rubric": [
    "Evaluate independent cases: IN/500 is true, IN/501 false, NP/MAX_VALUE true, and US/0 false. Show the original fixed predicate and interpret the AST against each immutable context.",
    "Provide separate terminal and nonterminal roles and exact grammar. Test zero/MAX_VALUE thresholds and weights, negative rejection, null contexts/codes/children and blank code rejection without a usable partial AST or changes to an existing valid tree.",
    "Preserve valid code whitespace and demonstrate that \" IN \" does not match \"IN\" under exact comparison. Specify description escaping as diagnostic text; do not promise a round-trip parser that was not implemented.",
    "Show short-circuit visitation independently, using an explicitly testable tracing context or test expression protocol rather than inferring visits from final results alone. A full describe must still contain both branches. Keep any tracing state out of immutable production context guarantees.",
    "Share a subexpression in two positions and explain occurrence evaluation, absence of caching, safe publication and recursive-depth limits. Contrast Composite structure with grammar interpretation, and justify avoiding a language for one fixed routing rule."
  ],
  "pitfalls": [
    "A Composite-shaped tree becomes an Interpreter example only with an explicit grammar, context and defined evaluation semantics.",
    "Constructing an AST directly does not implement tokenization, parsing, text precedence or arbitrary Java evaluation.",
    "Unknown-variable errors are reached-read errors in this lesson. They are not three-valued logic and are not identical to production Feature Flag missing-attribute behavior.",
    "Short-circuiting can skip a valid expression’s evaluation, but cannot rescue a null child or malformed name rejected at construction.",
    "describe covers configured syntax; it is neither an execution trace nor proof that every variable was read.",
    "Immutable nodes can share references. This implies neither exclusive lifecycle ownership nor bounded recursion, memoization or a performance measurement.",
    "Illustrations show verified recorded Java values; the browser does not execute the JVM."
  ],
  "module": {
    "path": "/featureflag",
    "title": "Inspect Feature Flag’s narrow rule language",
    "text": "E08 supports a narrow production Interpreter role mapping: RuleNodeDto carries a rule-node vocabulary, ConditionTreeBuilder validates and constructs Conditions, terminal conditions read UserContext, and AND/OR/NOT recursively interpret the tree. The dedicated test exercises the actual controller → builder → service path, valid nested rules, rejected replacements, retained earlier roots and the different missing-attribute behavior. The production grammar includes COUNTRY, USERID, ATTRIBUTE and PERCENTAGE terminals, nonempty n-ary AND/OR and unary NOT; it is not this lesson’s binary variable grammar. The DTO builder is not a general text parser and is not claimed to reject every unused DTO field. Real AND/OR evaluation short-circuits, while describe visits all configured children, verified separately with instrumented Conditions as required by RCA-143. UserContext is mutable, unlike the lesson Context, and Condition is open to custom implementations; built-in construction does not prove arbitrary implementations immutable, acyclic or thread-safe. This mapping interprets validated rule trees only and does not audit all targeting, HTTP, concurrency or input-depth behavior.",
    "sources": [
      "backend/src/main/java/com/lld/featureflag/condition/RuleNodeDto.java",
      "backend/src/main/java/com/lld/featureflag/condition/ConditionTreeBuilder.java",
      "backend/src/main/java/com/lld/featureflag/condition/Condition.java",
      "backend/src/main/java/com/lld/featureflag/condition/AndCondition.java",
      "backend/src/main/java/com/lld/featureflag/condition/OrCondition.java",
      "backend/src/main/java/com/lld/featureflag/condition/NotCondition.java",
      "backend/src/main/java/com/lld/featureflag/model/UserContext.java",
      "backend/src/main/java/com/lld/featureflag/controller/FeatureFlagController.java",
      "backend/src/main/java/com/lld/featureflag/service/FeatureFlagService.java",
      "backend/src/test/java/com/lld/learning/InterpreterLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "A tiny grammar can be represented directly as an AST whose nodes interpret against an explicit context.",
    "Define validation, missing bindings and evaluation order precisely; short-circuit evaluation and full descriptions visit different things.",
    "Composite supplies structure, Interpreter adds language meaning. Parsers, resource budgets and larger language tooling are separate work."
  ],
  "references": [
    {
      "title": "Java Language Specification 17: conditional-and operator",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.23"
    },
    {
      "title": "Java Language Specification 17: conditional-or operator",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.24"
    },
    {
      "title": "Java 17 API: Map.copyOf",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html#copyOf(java.util.Map)"
    }
  ],
  classModel,
  code: [{ filename: 'interpreter/Expression.java', source: source0 }, { filename: 'interpreter/Context.java', source: source1 }, { filename: 'interpreter/Variable.java', source: source2 }, { filename: 'interpreter/And.java', source: source3 }, { filename: 'interpreter/Or.java', source: source4 }, { filename: 'interpreter/Not.java', source: source5 }, { filename: 'interpreter/InterpreterDemo.java', source: source6 }],
  output
};
