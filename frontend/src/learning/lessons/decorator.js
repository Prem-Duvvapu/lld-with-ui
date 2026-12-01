import classModel from '../class-models/decorator';
import source0 from '../examples/decorator/Quote.java?raw';
import source1 from '../examples/decorator/BaseQuote.java?raw';
import source2 from '../examples/decorator/QuoteDecorator.java?raw';
import source3 from '../examples/decorator/HandlingFee.java?raw';
import source4 from '../examples/decorator/PercentOff.java?raw';
import source5 from '../examples/decorator/DecoratorDemo.java?raw';
import output from '../examples/decorator-output.txt?raw';
import snapshots from '../examples/decorator-snapshots.json';

export default {
  "id": "decorator",
  classModel,
  output,
  "summary": "Build a price one policy at a time using objects that keep the same Quote contract. Trace fee and discount wrappers, observe why their order changes the result, and inspect real coffee customization.",
  "prerequisites": "Interfaces, Composition and Polymorphism. The client calls an interface; a wrapper retains another implementation and delegates through it. Inheritance appears only as shared implementation in this example.",
  "objectives": [
    "Recognize the component, concrete component, decorator and client roles from their actual calls.",
    "Trace an ordered wrapper chain and defend its amount, rounding and rejection contracts.",
    "Separate added behavior from interface adaptation and access control, and state the limits of immutable links."
  ],
  "problem": "A shop starts with a quoted price of 1000 cents. Checkout sometimes adds a 200-cent handling fee and sometimes applies a 20 percent discount. A promotion may include the fee in its discount or deliberately leave it outside. The shop also needs a plain quote and may repeat a fee. A subclass for every combination, such as DiscountedFeeQuote and FeeAfterDiscountQuote, multiplies types as options grow. Checkout should still accept one Quote, and creating a customized quote must preserve the original. The example calculates values only: it charges nobody and changes no order or inventory.",
  "explanation": [
    {
      "title": "Begin with the simplest useful call",
      "text": "BaseQuote stores a nonnegative long amount in cents. checkout(Quote) calls amountCents without knowing its concrete class. A plain BaseQuote is already enough when no option applies. For one fixed price formula, a direct function may be simpler. Decorator is useful here because callers need optional combinations of behavior, selected as objects at construction, while checkout continues to use the same small interface. A large switch in checkout would couple that stable client to every new option."
    },
    {
      "title": "Give the roles concrete names",
      "text": "Quote is the component contract; BaseQuote is the concrete component. QuoteDecorator is an abstract decorator: it implements Quote and retains exactly one required Quote. HandlingFee and PercentOff are concrete decorators. DecoratorDemo constructs the chains, and checkout is the bounded client that uses only Quote. The wrapper both is a Quote for its caller and has a Quote for delegation. Merely having an interface field would not be enough: the outer object must remain usable through the same client contract and deliberately add behavior around the delegated result."
    },
    {
      "title": "Follow the calls inward and the amounts outward",
      "text": "new PercentOff(new HandlingFee(base, 200), 20) makes PercentOff the outer object passed to checkout. amountCents first enters PercentOff, then HandlingFee, then BaseQuote. BaseQuote returns 1000; HandlingFee adds 200 to return 1200; PercentOff subtracts 240 to return 960. Each wrapper asks its delegate for the amount exactly once per amount call. description is a separate call that walks the chain and appends its operation as the calls return. The displayed arrows read the calculation order, from base toward the outside; they are not a runtime stack capture."
    },
    {
      "title": "Order is part of the business rule",
      "text": "new HandlingFee(new PercentOff(base, 20), 200) applies the discount first: 1000 becomes 800, then the fee brings it to 1000. Addition and percentage discount do not commute. Decorator does not prescribe a universal order or sort wrappers for you. The caller assembling the chain owns that decision. Two additive fees happen to commute in price, but their repetition still applies twice. Neither the interface nor the pattern name forbids duplicates, removes layers or guarantees equivalent descriptions. A registry or a builder may simplify assembly later; that is a separate concern."
    },
    {
      "title": "Keep the numeric contract explicit",
      "text": "Successful amounts are nonnegative whole cents. Base amounts and fees accept zero and reject negatives; percent accepts 0 through 100 inclusive. A discount is floored in cents: 20 percent of 101 cents is a 20-cent reduction, leaving 81. PercentOff divides the amount before multiplication so Long.MAX_VALUE at 100 percent can safely become zero. HandlingFee uses Math.addExact, so an unrepresentable total throws ArithmeticException instead of wrapping negative. wrappedAmount also rejects a custom delegate returning a negative value. These checks do not prove arbitrary third-party Quotes are repeatable or side-effect-free; implementations must honor those behavioral promises."
    },
    {
      "title": "Retain a collaborator rather than edit it",
      "text": "Each wrapper stores its own final configuration and retained link. Constructors do not call the delegate to compute a snapshot; a later amount call computes through the chain. The displayed BaseQuote is immutable, so base, feeThenOff and offThenFee can safely share it and keep the base at 1000. final fixes a reference rather than freezing its target. Supplying a mutable Quote would make later quotes reflect its new state. No defensive deep copy, exclusive ownership, automatic thread safety, cycle detection or arbitrary recursion-depth guarantee follows from wrapping. A long chain adds objects and nested calls, which has debugging and stack costs."
    },
    {
      "title": "Distinguish inheritance from behavior assembly",
      "text": "HandlingFee extends QuoteDecorator to reuse null validation, delegate access and a default description implementation. That language relationship does not explain which price receives a fee: the retained Quote does. The combination is assembled from separate objects at runtime, and PercentOff can wrap HandlingFee without inheriting from it. Adding another wrapper leaves checkout unchanged, but construction code and configuration may still need edits. There is no claim that every caller is closed to change. A caller needing a concrete-only operation will not find it on Quote; keeping the component interface small is a deliberate tradeoff."
    },
    {
      "title": "Compare intent before calling every wrapper a Decorator",
      "text": "An Adapter translates an incompatible collaborator API into the contract a client needs. Both price wrappers already accept and expose Quote, so no incompatible-interface translation occurs here. A Proxy commonly controls access, lazy creation or a remote boundary through a compatible interface; these wrappers instead modify the quote calculation. Similar forwarding code can support different intentions, and a real object may combine roles. Composite usually combines multiple children into one group operation; this chain retains one delegate per layer. Pattern names explain a chosen responsibility, not a guarantee from an implements declaration."
    }
  ],
  "visual": {
    snapshots,
    "title": "Two wrapper orders, two prices",
    "summary": "Recorded Java results · whole cents and descriptions are scalars · reference labels show retained chains"
  },
  "code": [{ filename: "decorator/Quote.java", source: source0 },{ filename: "decorator/BaseQuote.java", source: source1 },{ filename: "decorator/QuoteDecorator.java", source: source2 },{ filename: "decorator/HandlingFee.java", source: source3 },{ filename: "decorator/PercentOff.java", source: source4 },{ filename: "decorator/DecoratorDemo.java", source: source5 }],
  "run": "javac --release 17 -d out decorator/Quote.java decorator/BaseQuote.java decorator/QuoteDecorator.java decorator/HandlingFee.java decorator/PercentOff.java decorator/DecoratorDemo.java\njava -cp out com.lld.learning.examples.decorator.DecoratorDemo",
  "quiz": {
    "prompt": "With base = new BaseQuote(101), compare a = new PercentOff(new HandlingFee(base, 9), 20) and b = new HandlingFee(new PercentOff(base, 20), 9). What do checkout(a), checkout(b) and checkout(base) return in cents?",
    "options": [
      {
        "id": "ordered",
        "text": "a = 88, b = 90, base = 101",
        "correct": true,
        "feedback": "Correct. a discounts 110 by 22 to reach 88. b floors its discount on 101 to 20, leaving 81, then adds 9 to reach 90. Neither wrapper edits the base."
      },
      {
        "id": "commute",
        "text": "a = 88, b = 88, base = 101",
        "feedback": "Only a includes the fee in the discounted amount. b adds its 9-cent fee after the discount, so changing the wrapper order changes the result."
      },
      {
        "id": "mutated",
        "text": "a = 88, b = 90, base = 90",
        "feedback": "The first two amounts are right, but a wrapper retains the immutable base instead of assigning a new value to it. The shared base still returns 101."
      },
      {
        "id": "round",
        "text": "a = 88, b = 89, base = 101",
        "feedback": "The discount itself is floored in cents. On 101 cents, 20 percent removes 20, leaving 81; then 9 yields 90. This contract does not floor the final discounted amount."
      }
    ]
  },
  "exercise": "Create a ParcelEstimate contract and an immutable BasicEstimate for a nonnegative weight charge in cents. Add a FixedSurcharge wrapper and a CapAt wrapper that returns the smaller of its delegated amount and a nonnegative cap. Use a 700-cent base, a 150-cent surcharge and an 800-cent cap: cap-after-surcharge must return 800; surcharge-after-cap must return 850. Keep the client dependent only on ParcelEstimate. Reject null delegates and negative configuration, detect addition overflow, preserve the base, and test repeating each wrapper. Explain why a mutable collaborator would change the contract; perform no shipping or payment.",
  "rubric": [
    "Identify the component, base, two wrappers and common client from the declarations and actual calls; retaining a delegate and implementing the contract are both necessary.",
    "Independently assert 800 versus 850 for the two orders and 700 for the retained base. Trace inward calls and outward return values.",
    "Check cap zero, surcharge zero, negative inputs, null delegates, a cap equal to the input and a cap above it; reject overflow rather than wrapping.",
    "Test repeated surcharge and repeated cap explicitly: repetition may accumulate or become idempotent according to each operation, not the pattern name.",
    "Explain the cost of extra objects and recursion, the limits of final links and the difference from inheritance, interface adaptation and access control."
  ],
  "pitfalls": [
    "Same signature does not prove the side-effect-free, repeatable Quote contract. A malicious or mutable delegate can break promises the wrappers cannot enforce.",
    "Wrapper order determines whether the fee participates in the discount. Additive examples alone can hide this decision.",
    "These descriptions explain the configured operation order; the browser replays recorded Java results and does not execute a JVM.",
    "There is no unwrapping lifecycle, exclusive ownership, payment effect or arbitrary graph-copy guarantee. The chain holds ordinary shared references.",
    "Adding a wrapper preserves the checkout interface; assembly and option selection still need deliberate maintenance."
  ],
  "module": {
    "path": "/coffee-machine",
    "title": "Inspect real coffee customization",
    "text": "CoffeeMachineService.addCustomization forwards to the live machine. In SELECTING state, addCustomization calls CoffeeMachine.wrapWithDecorator, which creates a concrete add-on around activeComponent, replaces only the root and reads description, price and ingredients through CoffeeComponent into the order. BrewingState later uses the active chain’s ingredient requirements. DecoratorLessonExampleTest exercises a seeded real CoffeeMachine session: an extra-shot and caramel stack retains its base and combines price and ingredients; returned maps can be changed without editing the base or chain. It also compares OatMilk(ExtraMilk(latte)) with ExtraMilk(OatMilk(latte)): the former substitutes all 210 dairy units; the latter leaves 150 oat plus 60 dairy. Thus additive prices do not imply order-independent ingredient behavior. OatMilk is a substitution, not the inherited additive hook alone. This bounded evidence covers actual assembly and selected values; it does not certify all recipes, HTTP behavior, payment, inventory concurrency or dietary safety. Extending add-on selection still changes the construction switch.",
    "sources": [
      "backend/src/main/java/com/lld/coffeemachine/decorator/CoffeeComponent.java",
      "backend/src/main/java/com/lld/coffeemachine/decorator/CoffeeDecorator.java",
      "backend/src/main/java/com/lld/coffeemachine/decorator/BaseCoffee.java",
      "backend/src/main/java/com/lld/coffeemachine/decorator/ExtraMilkDecorator.java",
      "backend/src/main/java/com/lld/coffeemachine/decorator/CaramelSyrupDecorator.java",
      "backend/src/main/java/com/lld/coffeemachine/factory/CoffeeFactory.java",
      "backend/src/main/java/com/lld/coffeemachine/decorator/ExtraShotDecorator.java",
      "backend/src/main/java/com/lld/coffeemachine/decorator/OatMilkDecorator.java",
      "backend/src/main/java/com/lld/coffeemachine/model/CoffeeMachine.java",
      "backend/src/main/java/com/lld/coffeemachine/service/CoffeeMachineService.java",
      "backend/src/main/java/com/lld/coffeemachine/state/SelectingState.java",
      "backend/src/main/java/com/lld/coffeemachine/state/BrewingState.java",
      "backend/src/test/java/com/lld/learning/DecoratorLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "Decorator keeps a client contract while a retained same-contract object supplies behavior to extend.",
    "Read the actual delegation order and numeric policy; a chain is ordered, and repetition has operation-specific effects.",
    "Immutable links, subtype declarations and forwarding syntax do not prove arbitrary collaborator behavior, ownership or concurrency."
  ],
  "references": [
    {
      "title": "Oracle Java 17 API: FilterInputStream retains and delegates to an InputStream",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/FilterInputStream.html"
    },
    {
      "title": "Oracle Java 17 API: BufferedInputStream adds buffering to another stream",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/BufferedInputStream.html"
    }
  ]
};
