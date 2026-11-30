import classModel from '../class-models/abstract-factory';
import source0 from '../examples/abstractfactory/Family.java?raw';
import source1 from '../examples/abstractfactory/Receipt.java?raw';
import source2 from '../examples/abstractfactory/Label.java?raw';
import source3 from '../examples/abstractfactory/CheckoutKitFactory.java?raw';
import source4 from '../examples/abstractfactory/PlainKitFactory.java?raw';
import source5 from '../examples/abstractfactory/BoxedKitFactory.java?raw';
import source6 from '../examples/abstractfactory/Checkout.java?raw';
import source7 from '../examples/abstractfactory/AbstractFactoryDemo.java?raw';
import output from '../examples/abstract-factory-output.txt?raw';
import snapshots from '../examples/abstract-factory-snapshots.json';

export default {
  "id": "abstract-factory",
  "classModel": classModel,
  "summary": "Create related products through one family factory. Exchange a receipt-and-label kit without changing its client, then expose exactly which mixes Java accepts and which runtime check rejects.",
  "prerequisites": "Factory Method and Composition. Recognize interface-based products and an injected collaborator; distinguish a retained factory from the temporary products returned for each render.",
  "objectives": [
    "Identify an AbstractFactory, its ConcreteFactories, multiple AbstractProduct roles and their compatible ConcreteProduct families.",
    "Trace a client using only factory/product contracts and predict a deliberate mixed-family failure.",
    "Compare simple selection, creator-subclass Factory Method and family-oriented Abstract Factory; state the costs of adding a family versus adding a product role and the limits of runtime compatibility tags."
  ],
  "problem": "A checkout display needs both a receipt and a parcel label in one visual style. A plain receipt with a boxed label is an invalid kit under this demonstration’s presentation rule. If client code independently selects each product, one missed branch can mix styles. How can the client obtain the related products through a single family choice while still detecting an implementation that breaks the promise?",
  "explanation": [
    {
      "title": "Begin with independent constructors",
      "text": "For a single fixed style, directly construct a plain receipt and plain label. With two styles, a centralized function returning a complete kit may still be the clearest design. The danger appears when each caller independently chooses receipt and label: choices can diverge and style-specific class names spread across the client. Abstract Factory makes the family a supplied collaborator with creation operations for the related roles. It is justified by coordinated variation, not by a desire to hide every new expression. The compatibility rule here is deliberately small: both returned products must report the same non-null Family tag."
    },
    {
      "title": "Read the roles and the family matrix",
      "text": "CheckoutKitFactory is the AbstractFactory contract. createReceipt returns the Receipt role and createLabel returns the Label role. PlainKitFactory and BoxedKitFactory are ConcreteFactories. The plain row of the family matrix contains PlainReceipt and PlainLabel; the boxed row contains BoxedReceipt and BoxedLabel. Receipt and Label are different AbstractProduct roles, with different render parameter meanings: integer cents for the receipt and number of items for the label. Each concrete product implements its role and reports its family. Two implementations of Receipt alone would be product alternatives, not this two-role family collaboration."
    },
    {
      "title": "Follow one client call",
      "text": "Checkout retains a non-null CheckoutKitFactory in a private final field. render(800, 2) validates the total, then the item count, asks that same factory for a Receipt and Label, checks the returned products and their tags, then renders both. A plain kit yields \"plain receipt 800 | plain label x2\". Passing a BoxedKitFactory when constructing a different Checkout changes both parts to \"[receipt 800] | [label x2]\" without changing Checkout.render. The client source names only the factory interface and product interfaces. Products are local variables, not fields; the client retains the factory, not a permanent receipt/label bundle. The concrete factories shown construct fresh products per accepted call."
    },
    {
      "title": "State the whole input contract",
      "text": "A total from 0 through 10000 cents is accepted; an item count from 1 through 4 is accepted. Other ints throw IllegalArgumentException with \"totalCents must be 0..10000\" or \"itemCount must be 1..4\". Total validation precedes count validation, and both precede factory calls. Null factories are rejected at construction with \"factory is required\". Null returned products, null receipt family tags or unequal family tags are implementation faults, rejected with IllegalStateException(\"incompatible checkout kit\") before either product is rendered. The product interfaces assume validated inputs; direct product callers take responsibility for that precondition. This example formats output only and has no payment or order state."
    },
    {
      "title": "Java does not prove family compatibility",
      "text": "The deliberately mixed anonymous factory in AbstractFactoryDemo returns a PlainReceipt and a BoxedLabel. This compiles: the declared return types are Receipt and Label, with no family parameter tying them together. Checkout catches the mismatch at runtime by comparing tags. A buggy product can also lie about its family or produce malformed output despite reporting the right tag. Tests intentionally compile such an implementation and demonstrate that equal tags can pass the guard while semantics remain wrong. Thus this design reduces accidental selection and rejects reported mismatches; it does not make all incompatible combinations unrepresentable. Richer domain validation, trusted construction boundaries or family-indexed types would need their own design and tests. The Family enum is a closed vocabulary, not a proof."
    },
    {
      "title": "Distinguish extension directions",
      "text": "Adding a new family means new implementations of both product roles and a new factory, plus an explicit Family value in this closed-tag example and wiring to choose the factory. The client algorithm can stay unchanged. Adding a new product role, such as a return slip, changes CheckoutKitFactory and requires every concrete factory to supply it; affected clients and tests must adapt. That is a real tradeoff when product kinds change frequently. Adding an operation to Receipt likewise affects its implementations. Do not promise every extension is modification-free. Public concrete product classes allow direct construction for tests and comparisons, so consumers are not forced by visibility to use only a factory."
    },
    {
      "title": "Compare all three factory styles",
      "text": "A simple factory centrally selects a product or complete kit from a key or condition; no creator subclass workflow is required. An EnumMap of injected strategies can perform selection without constructing anything. Factory Method puts a creation operation in a creator extension model: a concrete creator overrides it so inherited behavior can use another product. Abstract Factory supplies several related product roles from a coherent family through an injected factory contract. The focus is the coordinated family, not merely the number of factory methods or an abstract keyword. Abstract Factory creation operations can themselves use Factory Method; the patterns can coexist. Here Checkout uses composition and is final, so changing families does not require a Checkout subclass."
    },
    {
      "title": "Use family coordination where it matters",
      "text": "Use Abstract Factory when clients really need several cooperating products and configurations must exchange those products together, such as matching UI widgets or a tested protocol encoder/decoder pair. Avoid it for unrelated services just to group constructor calls, for one fixed pair with no family variation, or for a single pricing policy chosen from a menu. Costs include a family matrix to maintain, more interfaces, a factory per family and changes across all factories when product roles expand. If a validated immutable kit assembled in one function meets the requirement, choose that simpler option. Family factories coordinate construction; they do not automatically establish ownership, thread safety, security or transactional consistency."
    },
    {
      "title": "Keep production evidence bounded",
      "text": "The existing audit did not establish a related-product Abstract Factory mapping in the production modules. Parking’s PricingStrategyFactory chooses one PricingStrategy from an EnumMap, and CoffeeFactory uses a recipe registry to create one base coffee component. Those are useful selection/construction designs but do not show related receipt/label-style roles that must agree as a family. The practice link is an inspect-and-contrast task. The standalone kit example provides the positive pattern evidence, with tests of both concrete families, invalid input, mixed tags and a compiling dishonest implementation."
    }
  ],
  "visual": {
    "title": "Exchange a family and inspect a broken promise",
    "summary": "Recorded Java results · integer cents and item counts · null result means rejection before a return value",
    "snapshots": snapshots
  },
  "code": [
    {
      "filename": "abstractfactory/Family.java",
      "source": source0
    },
    {
      "filename": "abstractfactory/Receipt.java",
      "source": source1
    },
    {
      "filename": "abstractfactory/Label.java",
      "source": source2
    },
    {
      "filename": "abstractfactory/CheckoutKitFactory.java",
      "source": source3
    },
    {
      "filename": "abstractfactory/PlainKitFactory.java",
      "source": source4
    },
    {
      "filename": "abstractfactory/BoxedKitFactory.java",
      "source": source5
    },
    {
      "filename": "abstractfactory/Checkout.java",
      "source": source6
    },
    {
      "filename": "abstractfactory/AbstractFactoryDemo.java",
      "source": source7
    }
  ],
  "output": output,
  "run": "javac --release 17 -d out abstractfactory/Family.java abstractfactory/Receipt.java abstractfactory/Label.java abstractfactory/CheckoutKitFactory.java abstractfactory/PlainKitFactory.java abstractfactory/BoxedKitFactory.java abstractfactory/Checkout.java abstractfactory/AbstractFactoryDemo.java\njava -cp out com.lld.learning.examples.abstractfactory.AbstractFactoryDemo",
  "quiz": {
    "prompt": "A CheckoutKitFactory returns a PlainReceipt from createReceipt and a BoxedLabel from createLabel. What happens when Checkout.render(800, 2) uses it, and what does that prove?",
    "options": [
      {
        "id": "runtime",
        "text": "It compiles, then throws incompatible checkout kit before rendering; the family rule is checked at runtime",
        "correct": true,
        "feedback": "Correct. Both products satisfy the declared role types. Their PLAIN and BOXED tags disagree, so Checkout throws IllegalStateException before either render. Equal tags still would not prove every semantic promise."
      },
      {
        "id": "compile",
        "text": "Java rejects the factory at compile time because Abstract Factory makes all mixed families impossible",
        "feedback": "The interface returns Receipt and Label, not family-indexed types. The demo’s mixed implementation is legal Java. The runtime comparison rejects this mismatch; ordinary interfaces do not prove cross-product compatibility."
      },
      {
        "id": "method",
        "text": "Checkout must be subclassed to override its creation hook before the family can change",
        "feedback": "That describes a creator-subclass Factory Method seam. Checkout is final and receives its factory by composition. Its client algorithm can stay the same when a different coherent family is injected."
      },
      {
        "id": "registry",
        "text": "A single enum lookup already proves Abstract Factory, so both products render regardless of their tags",
        "feedback": "An enum registry selecting one strategy is a simple selection mechanism, not evidence of coordinated product roles. This client explicitly obtains two roles and checks their tags; the check rejects the mixed kit."
      }
    ]
  },
  "exercise": "Build an independent document-exchange kit with Encoder and Decoder product roles. An ExchangeFactory supplies both. In the PLAIN family, encoding an ASCII uppercase word of length 1..4 produces \"P:\" plus the word; the decoder accepts exactly that form. In BRACKETED, encoding produces \"B:[\" plus the word plus \"]\" and the decoder accepts exactly that form. A client validates the word before creation, requests both products from one factory, checks equal non-null family tags and performs a round trip. Reject null, lowercase, empty, overlong or non-ASCII words with IllegalArgumentException(\"word must be 1..4 ASCII uppercase letters\"). A mixed reported family must fail before encode/decode. Do not reuse the receipt formatting; distinguish a matching tag from verified protocol interoperability.",
  "rubric": [
    "Identify both abstract product roles, both family rows, the abstract factory and the composed client. Keep concrete product construction in the concrete factories; avoid a client switch over product classes.",
    "Independently check exact encodings and decoded words for A, Z, AB and WXYZ in both families. Reject invalid words including null, empty, a, ABCDE and É before any factory operation; check the exact validation message and hook counts.",
    "Implement a mixed factory whose declared types compile, then verify rejection before encoding/decoding when reported family tags differ. Probe null products and null tags as broken factory promises.",
    "Test decoder rejection of the other family’s wire format and malformed prefixes/brackets. Construct a dishonest product that reports a matching tag but cannot interoperate: explain why a tag check alone misses that semantic error.",
    "Add a third family and list the required product, factory, tag and wiring changes. Then add a new product role and explain why all factories must change, even if the old client algorithm does not.",
    "Compare a single simple selector returning a validated kit, a Factory Method creator subclass and the composed Abstract Factory. Justify the family requirement and identify when the simpler kit function is enough. Do not claim constructors or Java interfaces make all mixes impossible."
  ],
  "pitfalls": [
    "Two arbitrary creation operations are not sufficient evidence of Abstract Factory: name the related roles, family constraint and client that uses the family.",
    "The mixed factory is a deliberate contract violation, not an alternate supported style. Its compilation demonstrates the difference between role typing and cross-product compatibility.",
    "Family equality is runtime validation of declared tags. It cannot prove honest tags, rendering semantics, compatible external protocols or future implementations.",
    "Adding a family in this example also edits the closed Family enum and client wiring. Adding a product role expands every factory contract; account for these costs.",
    "The model has a retained factory association and temporary product dependencies. Neither new expressions nor a final field establish a UML composition lifetime or automatic JVM destruction.",
    "Illustrations replay recorded Java results. The browser does not execute Java; the checkout is only presentation text, with no inventory, payment, I/O or persistent state."
  ],
  "module": {
    "path": "/parking-lot",
    "title": "Contrast one selected policy with a related family",
    "text": "No verified production related-product-family Abstract Factory mapping was established. Inspect /parking-lot and PricingStrategyFactory: getStrategy selects one already injected pricing object, with no second related product role or cross-product family contract. The lesson test confirms selection identity for the three policies and the one-role return signature. CoffeeFactory similarly creates a BaseCoffee from a recipe registry; its name and multiple recipes alone do not supply a related-product family. These source links support a bounded contrast, not a positive Abstract Factory claim or a reason to change either production module.",
    "sources": [
      "backend/src/main/java/com/lld/parkinglot/strategy/PricingStrategyFactory.java",
      "backend/src/main/java/com/lld/parkinglot/strategy/PricingStrategy.java",
      "backend/src/main/java/com/lld/coffeemachine/factory/CoffeeFactory.java",
      "backend/src/test/java/com/lld/learning/AbstractFactoryLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "Abstract Factory coordinates several related product roles through one family collaborator; the client uses role interfaces and can exchange the family by injection.",
    "A factory promise needs evidence: this implementation checks tags at runtime, while Java accepts mixed role implementations and cannot verify honest rendering.",
    "Compare coordinated families with central selection and creator-subclass creation. Balance easier family replacement against the cost of new product roles and remaining wiring."
  ],
  "references": [
    {
      "title": "GoF authors: Abstract Factory — intent, participants and consequences (publisher excerpt)",
      "url": "https://www.informit.com/articles/article.aspx?p=1398599"
    },
    {
      "title": "Oracle Java SE 17 JLS: Interfaces and their contracts",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-9.html"
    },
    {
      "title": "Oracle Java SE 17 JLS: final fields",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.3.1.2"
    }
  ]
};
