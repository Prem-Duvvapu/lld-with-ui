import classModel from '../class-models/chain-of-responsibility';
import source0 from '../examples/chain/Decision.java?raw';
import source1 from '../examples/chain/FragileGate.java?raw';
import source2 from '../examples/chain/Gate.java?raw';
import source3 from '../examples/chain/Parcel.java?raw';
import source4 from '../examples/chain/PrepaidGate.java?raw';
import source5 from '../examples/chain/WeightGate.java?raw';
import source6 from '../examples/chain/ChainDemo.java?raw';
import output from '../examples/chain-of-responsibility-output.txt?raw';
import snapshots from '../examples/chain-of-responsibility-snapshots.json';

export default {
  "id": "chain-of-responsibility",
  "summary": "Trace an explicit reject-and-stop, pass-and-continue chain and verify the real Coupon eligibility call before discount application.",
  "prerequisites": "Interfaces and Association: a handler protocol, retained successor links and polymorphic dispatch. The example uses an abstract class to centralize traversal.",
  "objectives": [
    "Predict the visited prefix and first rejection for a concrete ordered chain.",
    "Extend a handler policy without rewriting traversal while accounting for wiring changes.",
    "Verify the actual Coupon policy and separate eligibility, redemption and discount responsibilities."
  ],
  "problem": "A parcel desk must check maximum weight, a smaller fragile limit and prepayment in that order. It needs the first rejection and a trace of which rules ran. An ordered if ladder works, but reusable policy objects could compose different desk chains. How can each handler reject or delegate without every caller repeating traversal?",
  "explanation": [
    {
      "title": "Execute the fixed ladder first",
      "text": "ChainDemo.plain evaluates weight, fragile limit and prepayment in order, returning at the first failure. The demo runs it first on a 1200g fragile unpaid parcel and then runs the handler chain. For one fixed small policy, the ladder is easier to read and avoids several objects. A chain is useful when ordered checks must be composed or extended independently; its configuration is still real work and can change behavior."
    },
    {
      "title": "Name the protocol and stop policy",
      "text": "Gate is an abstract handler with a final check operation, a protected rejection hook and a final successor reference. Null rejection means pass and continue; a nonblank reason means reject immediately. Passing the tail accepts. WeightGate(1000) → FragileGate → PrepaidGate is the concrete order. The client calls only the head. This is reject-and-stop validation, not claim-and-stop request routing and not a cumulative approval chain; each is a possible Chain of Responsibility policy that must be specified rather than inferred from the name."
    },
    {
      "title": "Read the visited prefix",
      "text": "For 1200g fragile unpaid, only weight runs. At 700g fragile unpaid, weight passes, fragile rejects and prepaid never runs. At exactly 500g fragile unpaid, both size checks pass and prepayment rejects. At 500g fragile prepaid, all checks pass and the result has accepted=true and reason=null. Decision copies its visited list, so later calls cannot change the historical trace. Not every handler processes every request, and passing one check never means the entire chain accepted."
    },
    {
      "title": "State validation and extension boundaries",
      "text": "Parcel accepts every positive int weight, including Integer.MAX_VALUE. WeightGate requires a positive maximum and compares directly instead of using overflow-prone subtraction. A null request fails at the head before policy evaluation. An external Gate subclass can add a rejection rule without modifying traversal, but assembly must still insert it in an intentional position. The hook promises a pure pass-or-reject result; a malicious or stateful subclass can break that contract. Exceptions propagate, with no fabricated acceptance or automatic compensation."
    },
    {
      "title": "Separate immutable example links from production links",
      "text": "The example’s constructor-only final links form a fixed finite chain under ordinary construction. Each check has its own local trace and the included handlers are immutable and pure; arbitrary subclasses can add unsafe shared state. No hot reconfiguration is supported, and very long recursive chains can exhaust the stack. Coupon EligibilityHandler instead exposes mutable setNext. Its factory wires min-cart → category → first-order, and check returns the first Optional rejection. This inspected setup does not prove arbitrary production relinking, reuse across factories or concurrent mutation safe."
    },
    {
      "title": "Trace the verified Coupon service boundary",
      "text": "CouponService.doApply looks up the coupon and checks expiry, then runs EligibilityChainFactory. A rejection throws IneligibleCartException before tryRedeem and before strategy resolution or discount application. Eligible requests proceed to the coupon’s redemption lock, then select one DiscountStrategy. The lesson test uses the real factory/handlers/service with observed strategies to verify that order and unchanged redemption count on rejection. Eligibility is a chain; discount selection is Strategy. The test does not establish end-to-end atomicity, mutable cart safety or every production race."
    },
    {
      "title": "Compare neighboring patterns and costs",
      "text": "Observer normally notifies independent subscribers rather than interpreting the first rejection as a stop. Decorator wraps a shared component contract to add behavior around delegation; its intent differs from ordered eligibility decisions even when object shapes look similar. Strategy chooses a policy; this chain composes several policies and stops according to an explicit rule. Avoid an elaborate chain when a short fixed ladder is clearer, and avoid relying on side effects from handlers that may never be reached."
    }
  ],
  "quiz": {
    "prompt": "WeightGate(1000) → FragileGate → PrepaidGate checks a 700g fragile unpaid parcel. What is the result and visited order?",
    "options": [
      {
        "id": "0",
        "text": "Rejected for \"fragile exceeds 500g\"; visited weight → fragile",
        "feedback": "Correct. Weight passes, fragile rejects, and traversal stops before checking prepayment. The parcel being unpaid does not change the first rejection.",
        "correct": true
      },
      {
        "id": "1",
        "text": "Rejected for prepayment; every handler must run",
        "feedback": "This protocol returns immediately on the first rejection. It does not broadcast to all handlers."
      },
      {
        "id": "2",
        "text": "Accepted because 700g passes the head’s 1000g rule",
        "feedback": "Passing the head delegates to the successor; only passing every reached check through the tail accepts."
      },
      {
        "id": "3",
        "text": "All failures are collected in an unordered list",
        "feedback": "Decision stores one reason and the ordered visited prefix. Collect-all validation would require a different explicit policy."
      }
    ]
  },
  "exercise": "Build a document-upload eligibility chain over an immutable request (byteCount, mediaType, authenticated). Require positive byteCount, then check a configured 2048-byte maximum, exact allowed media type, and authentication in that order. Then extend the request schema with filename and add an independent FilenameGate after media validation and before authentication. That gate first rejects null/blank filenames, then exact names on a configured forbidden-name list. Keep earlier byte/media failures first. For allowed image/png, a 1024-byte authenticated safe.png request passes; blocked.png rejects at FilenameGate even if authentication would also fail. A wrong media type rejects before that gate. State whether filename whitespace is preserved and use the same exact-match policy in your tests. Keep traversal and result history separate from upload side effects.",
  "rubric": [
    "Reject an oversized wrong-type anonymous upload at size only; reject a small wrong-type request at size → media only; reject an unauthenticated valid-type request at the authentication gate. Assert exact first reason and trace.",
    "Accept exactly 2048 bytes with allowed media and authentication; reject 2049 and Integer.MAX_VALUE without arithmetic overflow. Reject zero/negative byte counts and null requests before policy execution.",
    "Extend the request with filename, add FilenameGate as an independently compiled handler after media and before authentication, and prove an earlier rejection never invokes it. Check null/blank, safe.png, blocked.png and the declared whitespace policy. Account for the wiring edit rather than claiming zero changes everywhere.",
    "Run two requests through one fixed chain and confirm the first immutable result/trace remains unchanged. A failed check performs no upload, charge or redemption.",
    "Compare the ladder and chain on the same input table. Explain pass-and-continue versus claim-and-stop and why the real Coupon mutable-link implementation needs its own reconfiguration policy."
  ],
  "pitfalls": [
    "Not every handler is required to process every request: stopping behavior is part of the protocol.",
    "A fixed immutable example does not prove a mutable production setNext chain safe to reconfigure concurrently.",
    "A reusable handler with hidden side effects or shared mutable request state changes the reasoning and concurrency contract.",
    "The browser shows recorded Java decisions; it does not execute Java or apply a real coupon."
  ],
  "module": {
    "path": "/coupon",
    "title": "Trace real Coupon eligibility",
    "text": "Verified E11 mapping: EligibilityChainFactory wires MinCartValueHandler → CategoryRestrictionHandler → FirstOrderOnlyHandler. EligibilityHandler.check stops on the first present rejection and delegates on an empty Optional. CouponService.doApply runs this eligibility chain after expiry and before redemption/discount. The focused lesson test executes the actual factory and service, checking first-rejection order, unchanged rejected cart/redemption state and zero strategy-resolution/application calls until eligibility passes. Actual handler links remain mutable; no concurrent rewiring, transaction or universal thread-safety claim follows.",
    "sources": [
      "backend/src/main/java/com/lld/coupon/chain/EligibilityHandler.java",
      "backend/src/main/java/com/lld/coupon/chain/EligibilityChainFactory.java",
      "backend/src/main/java/com/lld/coupon/service/CouponService.java",
      "backend/src/test/java/com/lld/learning/ChainOfResponsibilityLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "Specify an ordered stop/continue contract before calling an object pipeline a chain.",
    "A passing handler delegates; acceptance belongs to reaching and passing the tail in this protocol.",
    "Inspect real callers: Coupon eligibility precedes redemption and a separately selected discount Strategy."
  ],
  "references": [
    {
      "title": "Gamma, Helm, Johnson and Vlissides: Design Patterns (original publisher)",
      "url": "https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610"
    }
  ]
,
  classModel,
  visual: { title: "chain-of-responsibility: recorded Java protocol", summary: "Recorded Java results · the browser does not execute Java", snapshots },
  code: [{ filename: "chain/Decision.java", source: source0 }, { filename: "chain/FragileGate.java", source: source1 }, { filename: "chain/Gate.java", source: source2 }, { filename: "chain/Parcel.java", source: source3 }, { filename: "chain/PrepaidGate.java", source: source4 }, { filename: "chain/WeightGate.java", source: source5 }, { filename: "chain/ChainDemo.java", source: source6 }],
  output,
  run: "javac --release 17 -d out chain/Decision.java chain/FragileGate.java chain/Gate.java chain/Parcel.java chain/PrepaidGate.java chain/WeightGate.java chain/ChainDemo.java\njava -cp out com.lld.learning.examples.chain.ChainDemo"
};
