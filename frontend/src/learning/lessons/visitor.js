import classModel from '../class-models/visitor';
import source0 from '../examples/visitor/Element.java?raw';
import source1 from '../examples/visitor/Visitor.java?raw';
import source2 from '../examples/visitor/Article.java?raw';
import source3 from '../examples/visitor/Video.java?raw';
import source4 from '../examples/visitor/CostVisitor.java?raw';
import source5 from '../examples/visitor/LabelVisitor.java?raw';
import source6 from '../examples/visitor/VisitorDemo.java?raw';
import output from '../examples/visitor-output.txt?raw';
import snapshots from '../examples/visitor-snapshots.json';

export default {
  "id": "visitor",
  "summary": "Move cost quoting and labels into independent visitors over a stable Article/Video family. Trace real accept/visit double dispatch and the cost of changing that family.",
  "prerequisites": "Interfaces and Polymorphism. Generic return types let each operation return its own result; sealed elements make this example’s stable family explicit.",
  "objectives": [
    "Execute a direct solution before deciding whether a separate operation family pays for its protocol.",
    "Trace runtime accept dispatch, compile-time visit overload selection and runtime visitor implementation dispatch.",
    "Add an independent operation without editing elements, then explain why a new element changes every visitor."
  ],
  "problem": "An editorial desk quotes reuse rights for articles by word and videos by second. Initially a client knows one Article and one Video, so two direct multiplications suffice. Later the same mixed collection needs cost quotes and catalog labels, and new export operations arrive more often than new content kinds. Putting every operation on each element spreads an operation across classes; putting type tests in each client duplicates knowledge of the family. We will move operations into visitors while deliberately fixing the two content kinds. These are integer-cent quotes, not invoices or payments.",
  "explanation": [
    {
      "title": "Execute the plain alternative first",
      "text": "VisitorDemo first multiplies 120 words by 2 cents and 30 seconds by 5 cents, returning 240 and 150. No visitor exists yet. Direct code is clearer for these two known values and remains the preferred option if the requirements stop here. Visitor adds an accept method, an overloaded operation interface and one implementation per operation; use it when many external operations need type-specific behavior over a relatively stable family, rather than to replace two lines automatically."
    },
    {
      "title": "Name the element and operation roles",
      "text": "Element is the Element protocol. Article and Video are immutable ConcreteElements. Visitor<R> declares visit(Article) and visit(Video); CostVisitor and LabelVisitor are two independent ConcreteVisitors. VisitorDemo is the client. Both operations handle both elements: a cost returns Integer, while a label returns String. Neither operation delegates to the other, and elements contain no pricing or label algorithm. The sealed permits list intentionally describes a closed family; Visitor in general does not require Java sealing."
    },
    {
      "title": "Trace overload selection and overriding separately",
      "text": "With Element first = article and Visitor<Integer> cost = new CostVisitor(2,5), first.accept(cost) dispatches at runtime to Article.accept. Inside that body this has compile-time type Article, so Java selects visit(Article), not visit(Video). The invocation on cost then dispatches to CostVisitor.visit(Article). A Video reference selects Video.accept and its typed this selects visit(Video). Changing to LabelVisitor changes the runtime operation implementation. Java does not dynamically select an overload using the runtime class of an ordinary argument: cost.visit(first) fails to compile because Visitor has no visit(Element). The protocol achieves double dispatch by combining these steps; overloaded methods alone are insufficient."
    },
    {
      "title": "Keep operations independent and results explicit",
      "text": "CostVisitor retains only two nonnegative rates. It multiplies words or seconds with Math.multiplyExact, so overflow throws ArithmeticException rather than wrapping to a negative quote. LabelVisitor retains nothing and preserves title whitespace inside brackets. accept returns the visitor result directly, with no shared lastResult or running total. A free-rate visitor can coexist with the original visitor; reusing one does not change the other’s rates or any element. A caller aggregating multiple quotes must separately decide checked-total, currency and rounding rules; no aggregate or fractional rate is implemented here."
    },
    {
      "title": "Reject invalid values without partial state",
      "text": "Article and Video reject null or blank titles and negative sizes at construction; valid title whitespace is never stripped. Zero sizes and zero rates are valid. Negative rates reject the CostVisitor constructor. accept rejects a null visitor before invocation. Direct visit(null) is outside the nonnull element contract and naturally throws NullPointerException. A failed quote cannot corrupt a partially accumulated total because these visitors have no accumulator. The huge article still exists after overflow; both it and the earlier article can be visited by a zero-rate visitor. No invalid constructor returns a usable object."
    },
    {
      "title": "Measure operation extensions and element costs honestly",
      "text": "The independent Java client adds a DurationVisitor implementing both overloads, without editing Element, Article, Video or either built-in visitor. Client wiring still selects the new operation. Adding Audio is the expensive direction: change Element’s permits list, add Audio.accept, add visit(Audio) to Visitor, and implement it in every visitor. The compiler rejects an incomplete visitor; this is a deliberate maintenance signal rather than proof that an old binary will remain compatible. Default catch-all overloads could hide missing behavior. The lesson uses neither instanceof chains nor a kind switch as a substitute for accept/visit."
    },
    {
      "title": "Compare Visitor with callback, Strategy and Composite",
      "text": "A Consumer<T>.accept call invokes one callback on one contract. Its spelling does not establish the element-controlled visit overload step, so Consumer.accept is not evidence of Visitor. Strategy commonly chooses one policy for one operation; Visitor groups one type-specific operation across all element kinds, and multiple such operation objects can coexist. Composite provides recursive structure; it does not by itself externalize operations or perform double dispatch. Visitor can traverse a Composite, but this example is a flat element family and puts iteration in the client. It makes no automatic recursive traversal promise."
    },
    {
      "title": "Use a stable family and expose only the data needed",
      "text": "Visitor fits compilers with stable node kinds, document export and other families where operations vary more than elements. Avoid it when element kinds change constantly, a single polymorphic method suffices, or visitors would need privileged access to sensitive internals. Public record accessors expose the limited data this example intentionally shares; private fields remain inaccessible. Built-in elements and visitors are immutable and do not retain one another, so their calls have no mutable shared operation state. A custom visitor can still be stateful, retain elements or throw; the interface grants no general lifetime, cancellation, thread-safety or transactional guarantee. No resources are opened or closed."
    }
  ],
  "visual": {
    "title": "Two operations over the same stable elements",
    "summary": "Recorded Java results · title whitespace is significant · selecting a step does not execute a JVM",
    snapshots
  },
  "run": "javac --release 17 -d out visitor/Element.java visitor/Visitor.java visitor/Article.java visitor/Video.java visitor/CostVisitor.java visitor/LabelVisitor.java visitor/VisitorDemo.java\njava -cp out com.lld.learning.examples.visitor.VisitorDemo",
  "quiz": {
    "prompt": "Element e refers to new Video(\"Clip\", 7). Visitor<Integer> a is new CostVisitor(2,3); Visitor<String> b is new LabelVisitor(). What happens for e.accept(a), e.accept(b), and a.visit(e)?",
    "options": [
      {
        "id": "dispatch",
        "text": "21; Video[Clip]: 7 seconds; a.visit(e) does not compile",
        "correct": true,
        "feedback": "Correct. Video.accept selects visit(Video); runtime visitor dispatch supplies each operation. The direct call sees only Element at compile time, for which Visitor has no overload."
      },
      {
        "id": "words",
        "text": "14; Article[Clip]: 7 words; a.visit(e) does not compile",
        "feedback": "The runtime element selects Video.accept, whose this is statically Video. Cost uses the seconds rate of 3; declaration order of the overloads does not choose Article."
      },
      {
        "id": "overload",
        "text": "21; Video[Clip]: 7 seconds; a.visit(e) returns 21",
        "feedback": "Java overload resolution uses the declared argument type Element in the direct call. Neither visit(Article) nor visit(Video) accepts an arbitrary Element, so that expression fails to compile."
      },
      {
        "id": "state",
        "text": "21; Video[Clip]: 21 seconds; a.visit(e) does not compile",
        "feedback": "The cost is returned, not stored into Video.seconds. The independent label operation still reads the immutable original 7 seconds."
      }
    ]
  },
  "exercise": "Design Visitor for a museum inventory with two stable elements: Painting(title, widthCm, heightCm) and Sculpture(title, kilograms). Start with a direct fixed painting calculation. Create an InsuranceVisitor returning long cents: paintings cost 3 cents per square centimetre and sculptures 300 cents per kilogram. A separate HandlingVisitor returns \"Flat: \" plus the title for paintings and \"Heavy: \" plus the title for sculptures, preserving title whitespace. Require positive dimensions/weight, nonblank titles and checked multiplication after widening to long. Add a third independent InventoryCodeVisitor over both existing elements. Do not introduce a third element in code; list every edit that adding Photograph would require.",
  "rubric": [
    "Predict independently that a 3×4 painting quotes 36 cents, a 5 kg sculpture quotes 1500 cents, and each handling result preserves its original title. Test through the common element interface with both visitors.",
    "Use accept and two typed visit overloads, without instanceof or kind switches. Demonstrate why visit(elementVariable) fails to compile while elementVariable.accept(visitor) succeeds.",
    "Reject null/blank titles, zero/negative measures and null visitors. Verify the original valid objects and all operations remain usable after each failure. Check MAX_VALUE dimensions: widening before multiplication is necessary, and the final rate multiplication must still reject long overflow.",
    "Add InventoryCodeVisitor with both overloads and independent expected outputs; existing elements and visitors need no edits. Enumerate permits/interface/all-visitor changes for a hypothetical Photograph and explain the binary compatibility limit.",
    "Describe public data exposure, returned results versus accumulation, custom visitor aliasing and concurrency limits. Contrast Strategy and a single Consumer callback using the actual call protocol rather than names."
  ],
  "pitfalls": [
    "Overload selection is static; overriding dispatch is dynamic. The element’s typed accept body is the bridge between them.",
    "An accept method that just invokes Consumer.accept, or a visitor containing a kind switch, does not demonstrate this double-dispatch protocol.",
    "The stable family makes new operations inexpensive and new element kinds expensive; Visitor does not make both directions free.",
    "Record fields remain private; public accessors intentionally expose the small immutable data model. A visitor is not granted private access.",
    "Built-in visitors have no accumulator or element retention. That is an implementation property, not a promise about arbitrary Visitor implementations.",
    "Illustrations replay recorded scalar values; they do not execute Java in the browser."
  ],
  "module": {
    "path": "/featureflag",
    "title": "Compare the Feature Flag recursive protocol",
    "text": "E23 establishes no verified positive production Visitor mapping; this is an evidence limit, not a proof of absence across the repository. In the inspected Feature Flag Condition family, AndCondition and OrCondition recursively call child.evaluate(UserContext), and describe separately walks their children. Those operations belong to the condition classes themselves: there is no element.accept(visitor) step selecting a typed visit overload. This is a Composite/Interpreter comparison, not a claimed Visitor implementation. Consumer.accept spelling would likewise be insufficient. The teaching Article/Video protocol is new canonical example code and changes no production module.",
    "sources": [
      "backend/src/main/java/com/lld/featureflag/condition/Condition.java",
      "backend/src/main/java/com/lld/featureflag/condition/AndCondition.java",
      "backend/src/main/java/com/lld/featureflag/condition/OrCondition.java",
      "LLD_CURRICULUM_COVERAGE.md"
    ]
  },
  "summaryPoints": [
    "Visitor moves one type-specific operation into an object covering every member of a stable element family.",
    "accept dispatch selects the element; typed this selects a visit overload; runtime visitor dispatch supplies the operation.",
    "New operations leave elements unchanged; new elements force protocol and visitor changes. State, resources and thread safety need separate contracts."
  ],
  "references": [
    {
      "title": "Java Language Specification 17: choosing the most specific method",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.2.5"
    },
    {
      "title": "Java Language Specification 17: locating the method to invoke",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.12.4.4"
    }
  ],
  classModel,
  code: [{ filename: 'visitor/Element.java', source: source0 }, { filename: 'visitor/Visitor.java', source: source1 }, { filename: 'visitor/Article.java', source: source2 }, { filename: 'visitor/Video.java', source: source3 }, { filename: 'visitor/CostVisitor.java', source: source4 }, { filename: 'visitor/LabelVisitor.java', source: source5 }, { filename: 'visitor/VisitorDemo.java', source: source6 }],
  output
};
