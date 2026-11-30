export default {
  "title": "Checkout client and the two related product families",
  "summary": "Checkout retains one abstract factory and uses two temporary product roles. PlainKitFactory supplies the plain row; BoxedKitFactory supplies the boxed row. Declared family tags are checked at runtime, not connected by Java generic constraints.",
  "classes": [
    {
      "name": "Checkout",
      "kind": "public final class",
      "source": "abstractfactory/Checkout.java",
      "description": "Composed client validating inputs, requesting two roles from one factory and comparing product tags before rendering.",
      "fields": [
        "- factory: CheckoutKitFactory {final}"
      ],
      "methods": [
        "+ Checkout(factory: CheckoutKitFactory)",
        "+ render(totalCents: int, itemCount: int): String"
      ]
    },
    {
      "name": "CheckoutKitFactory",
      "kind": "public interface",
      "source": "abstractfactory/CheckoutKitFactory.java",
      "description": "AbstractFactory contract promising a compatible Receipt and Label family.",
      "fields": [],
      "methods": [
        "+ createReceipt(): Receipt {abstract}",
        "+ createLabel(): Label {abstract}"
      ]
    },
    {
      "name": "PlainKitFactory",
      "kind": "public final class",
      "source": "abstractfactory/PlainKitFactory.java",
      "description": "ConcreteFactory constructing the plain receipt and label.",
      "fields": [],
      "methods": [
        "+ createReceipt(): Receipt",
        "+ createLabel(): Label"
      ]
    },
    {
      "name": "BoxedKitFactory",
      "kind": "public final class",
      "source": "abstractfactory/BoxedKitFactory.java",
      "description": "ConcreteFactory constructing the boxed receipt and label.",
      "fields": [],
      "methods": [
        "+ createReceipt(): Receipt",
        "+ createLabel(): Label"
      ]
    },
    {
      "name": "Receipt",
      "kind": "public interface",
      "source": "abstractfactory/Receipt.java",
      "description": "AbstractProduct role: reports a family and formats a validated total in integer cents.",
      "fields": [],
      "methods": [
        "+ family(): Family {abstract}",
        "+ render(totalCents: int): String {abstract}"
      ]
    },
    {
      "name": "Label",
      "kind": "public interface",
      "source": "abstractfactory/Label.java",
      "description": "AbstractProduct role: reports a family and formats a validated item count.",
      "fields": [],
      "methods": [
        "+ family(): Family {abstract}",
        "+ render(itemCount: int): String {abstract}"
      ]
    },
    {
      "name": "PlainKitFactory.PlainReceipt",
      "kind": "public static final class",
      "source": "abstractfactory/PlainKitFactory.java",
      "description": "ConcreteProduct reporting PLAIN and formatting the plain receipt.",
      "fields": [],
      "methods": [
        "+ family(): Family",
        "+ render(totalCents: int): String"
      ]
    },
    {
      "name": "PlainKitFactory.PlainLabel",
      "kind": "public static final class",
      "source": "abstractfactory/PlainKitFactory.java",
      "description": "ConcreteProduct reporting PLAIN and formatting the plain label.",
      "fields": [],
      "methods": [
        "+ family(): Family",
        "+ render(itemCount: int): String"
      ]
    },
    {
      "name": "BoxedKitFactory.BoxedReceipt",
      "kind": "public static final class",
      "source": "abstractfactory/BoxedKitFactory.java",
      "description": "ConcreteProduct reporting BOXED and formatting the boxed receipt.",
      "fields": [],
      "methods": [
        "+ family(): Family",
        "+ render(totalCents: int): String"
      ]
    },
    {
      "name": "BoxedKitFactory.BoxedLabel",
      "kind": "public static final class",
      "source": "abstractfactory/BoxedKitFactory.java",
      "description": "ConcreteProduct reporting BOXED and formatting the boxed label.",
      "fields": [],
      "methods": [
        "+ family(): Family",
        "+ render(itemCount: int): String"
      ]
    },
    {
      "name": "Family",
      "kind": "public enum",
      "source": "abstractfactory/Family.java",
      "description": "Closed compatibility vocabulary. Equal tags do not prove honest rendering behavior.",
      "fields": [
        "+ PLAIN: Family {enum constant}",
        "+ BOXED: Family {enum constant}"
      ],
      "methods": []
    }
  ],
  "relationships": [
    {
      "from": "Checkout",
      "to": "CheckoutKitFactory",
      "kind": "Association",
      "explanation": "The private final factory field retains the injected collaborator. Constructor validation forbids null; no ownership/lifetime contract is claimed.",
      "multiplicity": "Each Checkout → exactly 1 CheckoutKitFactory; each factory ← 0..* Checkout clients.",
      "navigation": "Checkout → its factory; factory interfaces declare no back-reference to Checkout."
    },
    {
      "from": "PlainKitFactory",
      "to": "CheckoutKitFactory",
      "kind": "Realization",
      "explanation": "PlainKitFactory implements both creation operations with plain products."
    },
    {
      "from": "BoxedKitFactory",
      "to": "CheckoutKitFactory",
      "kind": "Realization",
      "explanation": "BoxedKitFactory implements both creation operations with boxed products."
    },
    {
      "from": "PlainKitFactory.PlainReceipt",
      "to": "Receipt",
      "kind": "Realization",
      "explanation": "The nested plain receipt implements the receipt role; static nesting does not give it an enclosing factory instance."
    },
    {
      "from": "PlainKitFactory.PlainLabel",
      "to": "Label",
      "kind": "Realization",
      "explanation": "The nested plain label implements the label role."
    },
    {
      "from": "BoxedKitFactory.BoxedReceipt",
      "to": "Receipt",
      "kind": "Realization",
      "explanation": "The nested boxed receipt implements the same receipt role as the plain alternative."
    },
    {
      "from": "BoxedKitFactory.BoxedLabel",
      "to": "Label",
      "kind": "Realization",
      "explanation": "The nested boxed label implements the same label role as the plain alternative."
    },
    {
      "from": "Checkout",
      "to": "Receipt",
      "kind": "Dependency",
      "explanation": "render keeps the returned Receipt in a local variable, checks family and invokes render. Checkout has no receipt field."
    },
    {
      "from": "Checkout",
      "to": "Label",
      "kind": "Dependency",
      "explanation": "render keeps the returned Label in a local variable, checks family and invokes render. Checkout has no label field."
    },
    {
      "from": "PlainKitFactory",
      "to": "PlainKitFactory.PlainReceipt",
      "kind": "Dependency",
      "explanation": "createReceipt constructs a fresh PlainReceipt."
    },
    {
      "from": "PlainKitFactory",
      "to": "PlainKitFactory.PlainLabel",
      "kind": "Dependency",
      "explanation": "createLabel constructs a fresh PlainLabel."
    },
    {
      "from": "BoxedKitFactory",
      "to": "BoxedKitFactory.BoxedReceipt",
      "kind": "Dependency",
      "explanation": "createReceipt constructs a fresh BoxedReceipt."
    },
    {
      "from": "BoxedKitFactory",
      "to": "BoxedKitFactory.BoxedLabel",
      "kind": "Dependency",
      "explanation": "createLabel constructs a fresh BoxedLabel."
    }
  ],
  "notes": [
    "Family matrix: PLAIN = PlainReceipt plus PlainLabel; BOXED = BoxedReceipt plus BoxedLabel. These rows are contracts of the concrete factories, not Java type-level coupling between the return values.",
    "Family appears in product return types and equality checks. Those small enum-use dependencies, factory-to-abstract-product return dependencies, JDK types, implicit constructors and demo plumbing are omitted as connectors.",
    "The deliberately mixed anonymous factory is shown in AbstractFactoryDemo, omitted as a class box. It legally returns a PLAIN Receipt and BOXED Label; runtime validation rejects their reported mismatch before rendering.",
    "No Receipt-to-Label ownership or navigation is invented: they do not retain each other. Checkout compares temporary results. The only retained collaborator in the client is its factory.",
    "Nested products are public static final classes; source nesting is organization and allows direct construction. It does not establish composition, a factory back-reference or automatic destruction.",
    "Adding a family also extends the closed Family enum in this example. Adding a product role expands the factory contract and requires every concrete factory to adapt. A matching tag alone is not behavioral compatibility.",
    "The overview, selectable typed relationships and complete text alternative describe source declarations, not JVM execution or object snapshots."
  ]
};
