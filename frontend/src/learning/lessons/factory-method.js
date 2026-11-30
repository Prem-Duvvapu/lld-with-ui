import classModel from '../class-models/factory-method';
import source0 from '../examples/factorymethod/Document.java?raw';
import source1 from '../examples/factorymethod/TextDocument.java?raw';
import source2 from '../examples/factorymethod/BracketDocument.java?raw';
import source3 from '../examples/factorymethod/ExportJob.java?raw';
import source4 from '../examples/factorymethod/TextExportJob.java?raw';
import source5 from '../examples/factorymethod/BracketExportJob.java?raw';
import source6 from '../examples/factorymethod/SimpleDocumentFactory.java?raw';
import source7 from '../examples/factorymethod/FactoryMethodDemo.java?raw';
import output from '../examples/factory-method-output.txt?raw';
import snapshots from '../examples/factory-method-snapshots.json';

export default {
  "id": "factory-method",
  "classModel": classModel,
  "summary": "Let a creator subclass choose the product used by an inherited workflow. Trace a real creation hook, contrast a simple selector and a related-family factory, and decide when inheritance is worth its cost.",
  "prerequisites": "Inheritance, Polymorphism and Interfaces. Follow an abstract base operation, an overridden instance hook and a product interface. Exceptions represent rejected inputs or broken creator promises; no files are written.",
  "objectives": [
    "Identify Creator, ConcreteCreator, Product and ConcreteProduct in a source-backed workflow.",
    "Predict which creation override runs when the caller holds an ExportJob reference, including validation before creation.",
    "Distinguish subclass-controlled creation from simple factories, enum registries and Abstract Factory; justify a simpler alternative when subclassing adds no useful extension seam."
  ],
  "problem": "A small export framework must validate a nonblank title, strip surrounding Java whitespace, render a document, then append a ready marker. Installed extensions supply text or bracket documents while reusing that order. Hard-coding new TextDocument in the base workflow prevents an extension from supplying its own document without replacing or editing the workflow. Where should product creation vary, and where should the common workflow remain?",
  "explanation": [
    {
      "title": "Start with the smaller alternative",
      "text": "For one fixed export style, construct a TextDocument directly and render it after validation. For a small closed menu, a simple factory can centralize a switch: SimpleDocumentFactory.create selects TEXT or BRACKET and rejects every other string, including null. Its result is a Document; callers still decide what to do with it. A map of configured products can serve a similar selection purpose, sometimes returning existing objects instead of creating new ones. None of these choices needs a creator subclass. Prefer such a small design when variation is only configuration. The example adds inheritance to teach a framework extension seam, not to declare switches inherently wrong."
    },
    {
      "title": "Name the four roles in this example",
      "text": "ExportJob is the Creator. Its public final export owns validation, title normalization, product use and the ready suffix. Its protected abstract createDocument is the factory method: an instance operation whose return type is the Product interface, Document. TextExportJob and BracketExportJob are ConcreteCreators. They override that hook and construct TextDocument and BracketDocument, the ConcreteProducts. Document.render promises formatting for a nonblank, already stripped title. Direct product callers must satisfy that precondition themselves; the shared workflow establishes it for exports. Products do not write files or retain titles."
    },
    {
      "title": "Trace the inherited workflow",
      "text": "In the demo, an ExportJob variable refers to a TextExportJob. Calling export with \" Ada \" enters ExportJob.export because neither concrete creator replaces that method. The guard accepts the title; strip produces Ada. Calling createDocument dispatches to TextExportJob, which returns a new TextDocument. The base operation calls render through Document, then returns \"validated -> text: Ada -> ready\". Replacing the creator with BracketExportJob changes the product and middle text to [Ada], while both surrounding workflow steps remain. The final method is a deliberate local choice to keep that order fixed; Factory Method as a pattern does not require every creator operation to be final."
    },
    {
      "title": "Keep failure and extension promises visible",
      "text": "Null or isBlank titles throw IllegalArgumentException with \"title must be nonblank\" before the creation hook runs. A null product from a bad extension throws IllegalStateException with \"creator returned no document\". A valid call after rejection still works because there is no stored failure state. final protects the export method from overriding, not the meaning of arbitrary products. A Document implementation can return nonsense or throw; ordinary Java method signatures cannot prove its rendering contract. The focused tests use an external creator that counts hook calls and records the title it receives: this independently verifies rejection-before-creation, stripping, one creation per valid call and inherited suffix behavior."
    },
    {
      "title": "Add a product without rewriting the base",
      "text": "A new export style needs a Document implementation and a creator subclass overriding createDocument. The inherited export need not change. The application still chooses or registers that creator somewhere; no claim of modification-free wiring follows. Each shown hook constructs a fresh product on each successful export. Reuse or pooling can be a separate lifecycle decision in other implementations of the pattern; an overriding method does not inherently promise fresh identity. Avoid invoking this overridable hook from a superclass constructor: subclass state may not yet be initialized."
    },
    {
      "title": "Compare all three factory styles",
      "text": "Simple factory: the caller asks a central selector for one product, as in create(\"BRACKET\"); extending a switch generally edits the selector. Factory Method: the caller uses a creator, and that creator’s inherited behavior calls an overridable creation operation; adding a creator changes which product the same workflow uses. Abstract Factory: a client is given a factory contract that supplies several related product roles as a family, such as a matching receipt and label. Family coherence is its purpose, not the presence of the word abstract. Abstract Factory can itself use overridable creation operations, so these structures can cooperate. A static named constructor is also often called a factory method in everyday Java vocabulary, but it is not this creator-subclass extension mechanism."
    },
    {
      "title": "Use the seam when it earns its cost",
      "text": "Use Factory Method when a reusable creator owns useful behavior but delegates the concrete helper or product to an existing subclass extension model. Keep product use in terms of its contract, so the base workflow does not downcast or switch on concrete types. Avoid adding parallel creator and product hierarchies for a single fixed constructor or a closed configuration menu. Constructor injection of a Document, or injection of a creation supplier when per-call creation matters, may be easier if there is no reason to inherit a creator. Those alternatives move the selection seam to composition. Costs here include two type hierarchies, extra navigation, behavioral promises for plugin authors and tests for hook order and invalid products."
    },
    {
      "title": "Inspect production selection without renaming it",
      "text": "Parking’s PricingStrategyFactory stores injected strategy objects in an EnumMap and resolves request names to a PricingStrategyType. Its getStrategy operation chooses an already constructed object; there is no creator superclass workflow that a concrete creator customizes. CoffeeFactory is another useful contrast: createBaseCoffee looks up a CoffeeRecipe and constructs a BaseCoffee. It is a recipe registry, not a verified creator-subclass example. The repository audit established no suitable production Factory Method teaching mapping. Use the module link to inspect these limits; the canonical export example supplies the positive evidence."
    }
  ],
  "visual": {
    "title": "One workflow, two creation overrides",
    "summary": "Recorded Java results · title preserves input whitespace · null result means no return value",
    "snapshots": snapshots
  },
  "code": [
    {
      "filename": "factorymethod/Document.java",
      "source": source0
    },
    {
      "filename": "factorymethod/TextDocument.java",
      "source": source1
    },
    {
      "filename": "factorymethod/BracketDocument.java",
      "source": source2
    },
    {
      "filename": "factorymethod/ExportJob.java",
      "source": source3
    },
    {
      "filename": "factorymethod/TextExportJob.java",
      "source": source4
    },
    {
      "filename": "factorymethod/BracketExportJob.java",
      "source": source5
    },
    {
      "filename": "factorymethod/SimpleDocumentFactory.java",
      "source": source6
    },
    {
      "filename": "factorymethod/FactoryMethodDemo.java",
      "source": source7
    }
  ],
  "output": output,
  "run": "javac --release 17 -d out factorymethod/Document.java factorymethod/TextDocument.java factorymethod/BracketDocument.java factorymethod/ExportJob.java factorymethod/TextExportJob.java factorymethod/BracketExportJob.java factorymethod/SimpleDocumentFactory.java factorymethod/FactoryMethodDemo.java\njava -cp out com.lld.learning.examples.factorymethod.FactoryMethodDemo",
  "quiz": {
    "prompt": "A client declares ExportJob job = new BracketExportJob() and calls job.export(\" Ada \"). Which result and classification follow from the shown source?",
    "options": [
      {
        "id": "hook",
        "text": "validated -> [Ada] -> ready; the inherited workflow calls an overridden creation hook (Factory Method)",
        "correct": true,
        "feedback": "Correct. The base workflow strips Ada, dispatches createDocument to BracketExportJob, renders the returned BracketDocument and adds the same suffix. Selection of the creator still happens in client wiring."
      },
      {
        "id": "simple",
        "text": "[Ada] only; every method returning a Document is a simple factory call",
        "feedback": "[Ada] is the direct product result in the simple-factory comparison. Here export also runs the inherited validation and surrounding markers. The classification depends on the creator override and its caller, not just a return type."
      },
      {
        "id": "family",
        "text": "validated -> [Ada] -> ready; two possible documents automatically establish Abstract Factory",
        "feedback": "The result is right, but alternative implementations of one Document role do not establish related product families. Abstract Factory would expose roles such as both Receipt and Label from a coherent family."
      },
      {
        "id": "declared",
        "text": "validated -> text: Ada -> ready; the ExportJob variable fixes which product gets constructed",
        "feedback": "The variable restricts the callable API, not the receiver’s overridden instance behavior. createDocument dispatches on the BracketExportJob object. The base type does not force a TextDocument."
      }
    ]
  },
  "exercise": "Design an independent guided-session framework. Session.run accepts participantCount 1..6, rejects other ints with IllegalArgumentException(\"participantCount must be 1..6\") before creation, obtains one Exercise product from a protected overridable hook, and returns \"start | \" plus its instruction(count) plus \" | done\". ReadingSession creates an exercise returning \"read in a group of N\"; DrawingSession creates one returning \"draw in a group of N\". Reject a null product with IllegalStateException(\"missing exercise\"). Add a third session without changing Session.run, and test it through a Session variable. Explain when a central simple selector or an injected supplier would be clearer; then describe a separate related-family requirement that would justify Abstract Factory. Do not just rename the export classes.",
  "rubric": [
    "Identify all four roles and keep the validation, product use and surrounding markers in the inherited operation. Both subclasses must override creation, not copy the workflow.",
    "Independently assert reading and drawing results at counts 1 and 6. Check 0, 7 and integer extremes and the exact rejection message; a counting hook must record zero creations for invalid counts and one for each accepted call.",
    "Use a test product that records its received count, so forwarding is tested independently of the displayed strings. A null-returning extension must fail with the specified message; a later valid run on an ordinary creator must still succeed.",
    "Compile an external subclass overriding the protected hook and use it through Session. Show that client code cannot instantiate abstract Session or override a final run if you choose to make it final.",
    "Add a third product/creator pair, state which wiring still changes, and justify whether subclass-based extension is actually required. A simple selector centralizes construction; an injected supplier can avoid the second hierarchy.",
    "Propose two related product roles, such as coordinated instruction sheets and evaluation forms, for an Abstract Factory comparison. Merely adding a second exercise implementation is still variation of one product role; it does not prove a family."
  ],
  "pitfalls": [
    "The export workflow resembles a fixed template with a creation hook. Identify the factory method itself separately from the entire workflow; not every overridable step creates a product.",
    "An abstract class, a factory-named file, a static create method or an EnumMap alone does not establish the creator-subclass collaboration.",
    "final export prevents replacing that operation but cannot verify product behavior, exception safety, thread safety or useful subclass intent.",
    "Document.render has a validated-input precondition. The concrete products concatenate strings; calling them directly with null bypasses export validation and lies outside that product contract.",
    "The illustration is recorded Java output, not a live JVM, object ownership diagram or actual exported file. There is no repository, payment, file encoding or resource cleanup in this example."
  ],
  "module": {
    "path": "/parking-lot",
    "title": "Inspect and contrast Parking’s strategy selector",
    "text": "No verified production creator-subclass Factory Method mapping was established. In /parking-lot inspect pricing selection as a bounded counterexample: PricingStrategyFactory resolves names through an EnumMap of injected strategies and returns the selected existing object. The dedicated lesson test proves returned identity for HOURLY, FLAT and DYNAMIC, the default and unknown-name rejection, and verifies that this factory has no application creator superclass. That behavior is useful policy selection; it does not supply the inherited creation-hook workflow taught here. CoffeeFactory.createBaseCoffee is a recipe-registry contrast, with existing CoffeeDecoratorCompositionTest coverage. Do not claim either whole module implements Factory Method or refactor its working selection merely to match the lesson.",
    "sources": [
      "backend/src/main/java/com/lld/parkinglot/strategy/PricingStrategyFactory.java",
      "backend/src/test/java/com/lld/learning/FactoryMethodLessonExampleTest.java",
      "backend/src/main/java/com/lld/coffeemachine/factory/CoffeeFactory.java",
      "backend/src/test/java/com/lld/coffeemachine/CoffeeDecoratorCompositionTest.java"
    ]
  },
  "summaryPoints": [
    "Factory Method places a product-creation override inside a useful creator collaboration; the base workflow operates on the Product contract.",
    "Trace declared API, actual creator, hook dispatch, returned product and subsequent workflow separately. Validation and behavioral promises remain explicit.",
    "Choose central selection for a simple menu, creator inheritance for its extension seam and Abstract Factory for coordinated related product roles. Name the remaining wiring and testing costs."
  ],
  "references": [
    {
      "title": "Gamma, Helm, Johnson and Vlissides: Design Patterns — Factory Method (pp. 107–116), publisher edition",
      "url": "https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610"
    },
    {
      "title": "Oracle Java SE 17 JLS: Overriding by instance methods",
      "url": "https://docs.oracle.com/javase/specs/jls/se17/html/jls-8.html#jls-8.4.8.1"
    },
    {
      "title": "GoF authors: Abstract Factory — related-family comparison and factory-method implementation",
      "url": "https://www.informit.com/articles/article.aspx?p=1398599"
    }
  ]
};
