import classModel from '../class-models/strategy';
import source0 from '../examples/strategy/Tariff.java?raw';
import source1 from '../examples/strategy/PerUnitTariff.java?raw';
import source2 from '../examples/strategy/CappedTariff.java?raw';
import source3 from '../examples/strategy/QuoteDesk.java?raw';
import source4 from '../examples/strategy/Tariffs.java?raw';
import source5 from '../examples/strategy/StrategyDemo.java?raw';
import output from '../examples/strategy-output.txt?raw';
import snapshots from '../examples/strategy-snapshots.json';

export default {
  "id": "strategy",
  "summary": "Separate tariff execution from selection: inject interchangeable algorithms and test shared validation, exact cents and overflow boundaries.",
  "prerequisites": "Interfaces, Composition and Polymorphism. A retained algorithm is a collaboration, not exclusive lifecycle ownership or behavioral proof by syntax alone.",
  "objectives": [
    "Identify context, strategy, concrete algorithms and separate selection wiring.",
    "Predict shared rejection contracts, differing valid prices and exact extreme arithmetic.",
    "Extend an algorithm without context edits while counting selection and construction edits honestly."
  ],
  "problem": "A print desk initially charges 40 cents per sheet. StrategyDemo first executes checked direct multiplication, which is sufficient for that fixed rule. A second tariff caps the total at 100 cents while serving the same quote workflow. Branching on tariff names in every caller spreads policy knowledge. QuoteDesk instead retains one Tariff; PerUnitTariff and CappedTariff calculate through that contract. Tariffs handles textual selection separately. This example quotes integer cents, collects no payment, reads no clock and changes no live Parking price.",
  "explanation": [
    {
      "title": "Execute the direct formula first",
      "text": "The demo starts with Math.multiplyExact(3L, 40L), returning 120 cents. For one stable rule, a direct expression or named function is simpler than several classes. The actual variation here is uncapped versus capped cost for the same units. Tariff contains that variation, while QuoteDesk keeps one interface call. A lambda can implement this single-operation contract; classes are useful for named policies with validated immutable configuration. A policy interface is justified by real algorithm variation, not possible future features alone."
    },
    {
      "title": "Trace the actual roles and call",
      "text": "QuoteDesk is the Context, Tariff the Strategy, and PerUnitTariff and CappedTariff the ConcreteStrategies. Client wiring selects a tariff, injects it and calls desk.quote. QuoteDesk forwards exactly once without policy-name switches, downcasts or type tests. A final field fixes that desk’s pairing; Strategy does not require a setter or replacement during an operation. Multiple desks can share an immutable built-in tariff. A third-party implementation must separately satisfy the behavioral contract; an interface signature cannot prove it."
    },
    {
      "title": "Put selection at its own boundary",
      "text": "Tariffs.select defaults null or blank names to METERED. Other names are trimmed, normalized with Locale.ROOT and parsed as nested enum Policy. Unknown names throw IllegalArgumentException. The selection switch constructs metered rate 40 or capped rate 40/cap 100. A branch here is intentional; QuoteDesk does not select again. Adding an implementation leaves the context unchanged, but public selection requires a new enum value, switch arm and construction wiring. This is a simple selection factory, not creator-subclass Factory Method or automatic open/closed compliance. Existing desks keep their tariffs after later selections or rejections."
    },
    {
      "title": "Defend behavioral interchangeability",
      "text": "Both built-ins accept nonnegative long units and reject negative units with IllegalArgumentException. Zero units cost zero. Configuration is nonnegative, including valid zero rates and caps. Results are exact nonnegative long cents; a mathematical result that cannot fit raises ArithmeticException. Per-unit uses checked multiplication. Capped mathematics always fits its nonnegative long cap. Negative units reject even under zero rate or cap. Null tariff injection rejects before a desk is returned. QuoteDesk delegates validation to the contract and trusts external implementations; it is not a sandbox enforcing every promise. Different legitimate numeric results do not violate interchangeability."
    },
    {
      "title": "Avoid an overflowing intermediate",
      "text": "Math.min(Math.multiplyExact(units, rate), cap) incorrectly rejects huge units when the final capped answer is small. CappedTariff handles zero rate, then compares units with cap divided by rate. Above that threshold it returns cap; otherwise multiplication is proven no greater than cap. At rate 40/cap 100, two units cost 80 and three cost 100. Long.MAX_VALUE overflows metered pricing but still costs exactly 100 under capped pricing. Uncapped arithmetic never silently wraps or saturates. There is no floating-point rounding or currency conversion. Rejections leave immutable configuration reusable."
    },
    {
      "title": "Compare Strategy, State and Template Method",
      "text": "Strategy represents an algorithm chosen by the client. State organizes behavior around lifecycle state and legal transitions; these quote calls neither advance state nor select the next tariff. Template Method defines an inherited algorithm skeleton with subclass hooks; this context retains an interface instead. Bridge supports separately refined abstraction and implementation dimensions; a single quote context with interchangeable algorithms establishes Strategy, without proving that larger intent. A factory chooses or creates a strategy; the returned strategy supplies behavior. Similar diagrams can serve different purposes, so explain the source responsibilities."
    },
    {
      "title": "Choose use and avoidance honestly",
      "text": "Use Strategy for real interchangeable algorithms requiring independent tests or configuration. Keep a direct formula or short conditional when classes and wiring would hide a stable rule. The built-ins are immutable and retain no counters, resources or clock; arbitrary injected mutable strategies need their own synchronization and lifecycle contract. There is no live swapping, background recalculation, pricing transaction or automatic policy registration. Every abstraction has reading and construction cost, so justify the variation boundary instead of claiming improvement from class count."
    }
  ],
  "quiz": {
    "prompt": "A metered desk uses rate 7. A capped desk uses rate 7/cap 20. What results follow for units 3, then Long.MAX_VALUE, then units 2 after catching any failure?",
    "options": [
      {
        "id": "exact",
        "text": "3: 21 / 20; MAX: ArithmeticException / 20; 2: 14 / 14",
        "correct": true,
        "feedback": "Correct. Metered rejects an unrepresentable exact product. Capped avoids that intermediate and returns 20. Neither failure changes configuration."
      },
      {
        "id": "both",
        "text": "3: 21 / 20; MAX: ArithmeticException / ArithmeticException; 2: 14 / 14",
        "feedback": "Capped compares against cap/rate before multiplying. Its exact final answer is 20, so no overflowing product is needed."
      },
      {
        "id": "wrap",
        "text": "3: 21 / 20; MAX: wrapped negative / 20; 2: 14 / 14",
        "feedback": "Math.multiplyExact throws instead of silently wrapping the signed long product."
      },
      {
        "id": "flat",
        "text": "3: 21 / 20; MAX: ArithmeticException / 20; 2: 14 / 20",
        "feedback": "A cap is a maximum, not a flat charge. Two units cost 14, and the earlier extreme quote changed no state."
      }
    ]
  },
  "exercise": "Build a separate parcel quote context with ShippingRule over nonnegative whole grams. PerGramRule charges 3 cents per gram. BandRule charges zero for zero grams, 50 cents for 1 through 100 and 90 cents above 100. Execute a direct fixed-rule formula first, then inject both rules with no context type switches. Add FreeRule as an independently compiled implementation. Provide a separate named selector with declared absent and unknown-name behavior. Count enum/registration/construction edits separately from context edits. Keep quotes separate from payment and shipment lifecycle state.",
  "rubric": [
    "Independently assert both rules at 0, 1, 100, 101 and a larger weight. Assert negative rejection in every implementation, including FreeRule.",
    "PerGramRule must reject Long.MAX_VALUE by checked overflow while BandRule returns 90. Reuse objects after failures and verify exact unchanged results.",
    "Compile external FreeRule and inject it into the unchanged context. Prove one strategy invocation per context call, with no downcasts or algorithm-name branches.",
    "Test null strategy and unknown/blank/absent selection with documented defaults. Rejected selection must not replace a retained rule.",
    "Count wiring edits honestly and compare the design with a conditional, State transitions and a Template Method skeleton. State limits for mutable external strategies and concurrency."
  ],
  "pitfalls": [
    "Interchangeability is a shared behavior contract, not identical outputs or signature conformance alone.",
    "Selection may branch; context execution should not select the algorithm again.",
    "A capped exact result can fit even when its unnecessary uncapped intermediate overflows.",
    "New strategies can avoid context edits while enum/selection/wiring still change."
  ],
  "module": {
    "path": "/parking-lot",
    "title": "Inspect Parking pricing strategies",
    "text": "E02 is a verified Strategy mapping. PricingStrategy declares calculatePrice(Ticket); HourlyPricingStrategy, FlatRatePricingStrategy and DynamicPricingStrategy implement it. PricingStrategyFactory resolves optional names through PricingStrategyType and an EnumMap of injected objects, defaulting to HOURLY and rejecting unknown names with InvalidParkingRequestException. ParkingLotService.scanTicket selects pricing and calls calculatePrice on a detached preview; repository.completeExit calls the selected strategy when finalizing exit. Hourly counts whole elapsed hours with a one-hour minimum, rather than rounding each partial hour upward: a recorded 90-minute CAR stay costs 20 rupees, flat costs 50 and dynamic multiplies hourly by 1.5 to cost 30. Dedicated checks exercise those real policies and factory dispatch. Production uses double-valued prices and Ticket/time semantics, unlike this lesson’s integer-cents API. Adding public selection still needs enum/registration/wiring edits.",
    "sources": [
      "backend/src/main/java/com/lld/parkinglot/strategy/PricingStrategy.java",
      "backend/src/main/java/com/lld/parkinglot/strategy/PricingStrategyFactory.java",
      "backend/src/main/java/com/lld/parkinglot/strategy/HourlyPricingStrategy.java",
      "backend/src/main/java/com/lld/parkinglot/strategy/FlatRatePricingStrategy.java",
      "backend/src/main/java/com/lld/parkinglot/strategy/DynamicPricingStrategy.java",
      "backend/src/main/java/com/lld/parkinglot/service/ParkingLotService.java",
      "backend/src/main/java/com/lld/parkinglot/repository/ParkingLotRepository.java"
    ]
  },
  "summaryPoints": [
    "Strategy separates algorithm execution from client selection and wiring.",
    "The behavioral contract includes validation and arithmetic limits while legitimate policies return different prices.",
    "A new algorithm can avoid context edits without removing selection edits or proving third-party concurrency safety."
  ],
  "references": [
    {
      "title": "Java 17 Math.multiplyExact",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Math.html#multiplyExact(long,long)"
    },
    {
      "title": "Java 17 Locale.ROOT",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Locale.html#ROOT"
    }
  ],
  "run": "javac --release 17 -d out strategy/Tariff.java strategy/PerUnitTariff.java strategy/CappedTariff.java strategy/QuoteDesk.java strategy/Tariffs.java strategy/StrategyDemo.java\njava -cp out com.lld.learning.examples.strategy.StrategyDemo"
,
 classModel, output,
 visual: { title: 'One quote call, two tariff mathematics', summary: 'Recorded canonical Java results · step selection does not execute Java', snapshots },
 code: [{ filename: 'strategy/Tariff.java', source: source0 }, { filename: 'strategy/PerUnitTariff.java', source: source1 }, { filename: 'strategy/CappedTariff.java', source: source2 }, { filename: 'strategy/QuoteDesk.java', source: source3 }, { filename: 'strategy/Tariffs.java', source: source4 }, { filename: 'strategy/StrategyDemo.java', source: source5 }]
};
