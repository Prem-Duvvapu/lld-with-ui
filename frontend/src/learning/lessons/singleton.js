import classModel from '../class-models/singleton';
import contract from '../examples/singleton/PrintFees.java?raw';
import shared from '../examples/singleton/SharedPrintFees.java?raw';
import configured from '../examples/singleton/ConfiguredPrintFees.java?raw';
import desk from '../examples/singleton/PrintDesk.java?raw';
import demo from '../examples/singleton/SingletonDemo.java?raw';
import output from '../examples/singleton-output.txt?raw';
import snapshots from '../examples/singleton-snapshots.json';

export default {
  id: 'singleton', classModel,
  summary: 'Follow one class-associated instance, then compare ordinary objects shared by composition. Separate reference identity, equal behavior, safe initialization and managed lifetime before choosing global access.',
  prerequisites: 'Static vs Instance Members and Encapsulation: class fields, private constructors, reference equality and instance methods. The PrintFees interface and constructor injection are explained locally.',
  objectives: [
    'Trace private construction, class initialization and repeated access without claiming a machine-wide instance.',
    'Distinguish one instance from thread-safe mutable operations and from equal values.',
    'Choose between class-managed access and an ordinary injected dependency using configuration, testing and lifetime requirements.',
  ],
  problem: 'Two print desks quote 50 cents per page for 1–20 whole pages. They must use the same fixed policy, but a quote does not create a job or charge money. The simplest solution is to construct one ordinary ConfiguredPrintFees(20, 50) at application assembly and pass it to both desks. What changes if the requirement instead makes a particular class responsible for exposing one class-associated instance? What do we lose when another venue needs 30 cents per page?',
  explanation: [
    { title: 'Share by composition first', text: 'A single ordinary object can be passed to many consumers without being a Singleton. ConfiguredPrintFees validates its constructor values and stores immutable bounds and price; PrintDesk takes a PrintFees parameter and retains it. The assembler chooses whether two desks receive one policy or different policies. This keeps configuration and lifetime visible. A small constructor call is usually enough when no class-level identity guarantee is required. Do not introduce global lookup merely because two callers currently need the same collaborator.' },
    { title: 'Give the class an access point', text: 'SharedPrintFees closes ordinary external construction with a private constructor. Its private static final INSTANCE is initialized with new SharedPrintFees(), and instance() returns that same field. The class is final, so ordinary subclass construction cannot add alternate instances through inheritance. PrintFees is the product contract, SharedPrintFees controls its own creation/access, and SingletonDemo is the client that chooses this implementation. PrintDesk still depends on the interface; the global accessor is called at assembly rather than hidden inside every quote.' },
    { title: 'Initialization is a language guarantee with a scope', text: 'The Java initialization procedure coordinates initialization of a particular class, including its static field initializer. This eager form needs no hand-written double-checked locking. It is eager relative to initialization of SharedPrintFees, not necessarily JVM startup: calling its static instance() is an initializing use. Java class identity includes its defining loader, so separate isolated loaders can define separate SharedPrintFees classes with separate fields. The tests demonstrate that boundary. This does not elect one policy across application replicas, machines or processes. Reflection with privileged access can bypass this ordinary private-constructor restriction; the example is not a security boundary or an enum/serialization implementation.' },
    { title: 'Read identity separately from results', text: 'The first two accesses compare true using ==. Two distinct PrintDesk objects can retain that same policy and both return 100 cents for two pages. Conversely, two new ConfiguredPrintFees(20, 50) objects produce the same fee but compare false as policy references. Equal behavior for a given input is not identity, and identity is not a universal requirement for a fee algorithm. The recorded fields are measured booleans, integer cents and rejection text, not reference-address strings or a live JVM memory view.' },
    { title: 'Safe initialization does not serialize later work', text: 'SharedPrintFees has no mutable request fields. The calculation checks pages then multiplies a bounded positive value by 50. That local calculation is safe to call concurrently because it has no shared mutation. Class initialization would not make an added jobs++ counter atomic, protect a mutable list, or make a multi-step payment transaction correct. A thread-safe construction/access mechanism and a thread-safe operational contract are separate questions. The bounded concurrent test checks actual identity and calculation; it is not a browser scheduling experiment.' },
    { title: 'Reject without poisoning the shared object', text: 'A request outside 1..20 throws IllegalArgumentException with the stated message before returning a fee. No failure flag or current customer is stored, so a valid three-page quote immediately afterward still returns 150. Request-specific fields on a shared policy would risk leaking one caller’s state to another. The singleton must not become an unbounded global repository, universal service locator, or store for user drafts just because it is easy to reach.' },
    { title: 'Compare dependency-managed lifetime', text: 'In Spring, singleton scope is per bean definition and container. A container can assemble and share an ordinary object without a private constructor or a static accessor; two bean definitions or containers need not identify the same object. Our non-Spring PrintDesk assembly makes that decision directly. Injection lets a test supply an independent fixed policy and lets two venues coexist without resetting shared state. The comparison concerns who controls identity and lifetime; it does not claim Spring singleton scope automatically makes a mutable service safe or that every Spring service implements the GoF pattern.' },
    { title: 'Choose and pay for the constraint', text: 'Class-managed identity can fit a genuinely fixed, stateless or immutable class-associated service, such as the source-backed ATM state descriptor below. It restricts substitution and reconfiguration when consumers look it up directly, and global mutable state can couple tests and unrelated requests. Prefer injected ordinary dependencies when tenant configuration, independent tests, replacement, explicit shutdown, request lifetimes or resource ownership matter. This minimal example owns no file/socket to close and shows neither lazy-holder nor enum Singleton variants. Choose one instance because the required identity/lifetime demands it, not because it is a familiar pattern name.' },
  ],
  visual: { title: 'Identity and lifetime, recorded from Java', summary: 'Recorded Java results · integer cents · ordinary calls within one loaded class', snapshots },
  code: [
    { filename: 'singleton/PrintFees.java', source: contract },
    { filename: 'singleton/SharedPrintFees.java', source: shared },
    { filename: 'singleton/ConfiguredPrintFees.java', source: configured },
    { filename: 'singleton/PrintDesk.java', source: desk },
    { filename: 'singleton/SingletonDemo.java', source: demo },
  ],
  output,
  run: 'javac --release 17 -d out singleton/PrintFees.java singleton/SharedPrintFees.java singleton/ConfiguredPrintFees.java singleton/PrintDesk.java singleton/SingletonDemo.java\njava -cp out com.lld.learning.examples.singleton.SingletonDemo',
  quiz: {
    prompt: 'Two desks each receive new ConfiguredPrintFees(20, 50). Both quote two pages at 100 cents. Does that prove they share a Singleton?',
    options: [
      { id: 'distinct', text: 'No: equal fees coexist with two distinct policy objects', correct: true, feedback: 'Correct. Two ordinary new expressions construct distinct objects; sharesPolicyWith uses == and returns false. Shared configuration and equal results do not establish Singleton identity.' },
      { id: 'equal', text: 'Yes: equal fields cause Java to reuse one instance', feedback: 'Ordinary Java class instances are not automatically interned because their fields match. The configured constructor remains public and each new expression creates an object.' },
      { id: 'interface', text: 'Yes: implementing PrintFees limits every implementation to one object', feedback: 'The interface specifies a calculation operation. It imposes no cardinality or lifetime constraint on implementing classes.' },
      { id: 'thread', text: 'Only if both quotes happen on the same thread', feedback: 'Thread choice does not turn two separately constructed ordinary policies into one object. Construction/access scope and the safety of concurrent operations are separate questions.' },
    ],
  },
  exercise: 'A workshop has two rooms. Room A caps a session at 6 attendees; Room B caps it at 12. Design an immutable admission policy taking a requested attendee count and inject it into each room. Reject counts outside 1..the room cap without storing request state. Decide whether a class-managed Singleton is suitable, then show a composition that shares one policy for two identical rooms and a composition that keeps the two different caps independent. Also explain how the decision would change for a truly fixed, class-associated empty-state descriptor; do not simply rename the print-fee classes.',
  rubric: [
    'Write independent cap invariants and invalid-input behavior. Demonstrate 1 and the inclusive cap accepted; 0 and cap+1 rejected; a later valid request still succeeds.',
    'Show distinct room objects retaining either one shared policy or two independent policies. Assert identity separately from equal admission results.',
    'Explain why two simultaneous room configurations make a hidden mutable global cap unsuitable. Inject ordinary immutable policies without test reset hooks.',
    'For a class-associated descriptor alternative, identify private construction, static access and per-loaded-class scope. Explain why this scope cannot coordinate multiple service replicas.',
    'Keep initialization safety separate from operation safety; adding an occupancy counter needs its own atomic invariant and concurrency design.',
    'Compare application assembly with Spring’s per-bean/per-container lifetime. State a requirement that would justify a Singleton and one that would favor constructor injection instead.',
  ],
  pitfalls: [
    'One object shared by a caller or container is not evidence of a class-enforced Singleton.',
    'Private construction and final do not promise protection against deliberate reflective access; this example does not implement serialization or cloning.',
    'A static mutable current-user field would mix request lifetimes. No such state is stored here.',
    'The identity test uses isolated defining loaders to demonstrate scope; it does not claim ordinary imports reload a class on every call.',
    'Browser illustration buttons select pre-verified results. They neither execute Java nor create racing JVM threads.',
  ],
  module: {
    path: '/atm', title: 'Inspect one ATM state descriptor',
    text: 'IdleSessionState declares a public static final INSTANCE initialized with its private constructor. SessionStates.of(ATMState.IDLE) returns that same descriptor from an EnumMap. The descriptor exposes fixed allowed-next states and holds no account, card, balance or customer session. The lesson Java test checks identity and the real IDLE transition set. Inspect the state design in /atm and distinguish this reusable descriptor from each live session and the Spring-managed services. This is evidence for a bounded class-associated state Singleton, not proof that the entire ATM workflow is globally singleton or thread-safe.',
    sources: ['backend/src/main/java/com/lld/atm/state/IdleSessionState.java', 'backend/src/main/java/com/lld/atm/state/SessionStates.java', 'backend/src/main/java/com/lld/atm/state/SessionState.java', 'backend/src/test/java/com/lld/learning/SingletonLessonExampleTest.java'],
  },
  summaryPoints: [
    'Singleton makes a class control ordinary access to one instance; a caller can also share an ordinary object without that constraint.',
    'State the loaded-class scope, initialization guarantee and operational contract separately.',
    'Use explicit injection and appropriate lifetimes when independent configuration, replacement or tests matter more than global access.',
  ],
  references: [
    { title: 'Java Language Specification 17: class initialization procedure', url: 'https://docs.oracle.com/javase/specs/jls/se17/html/jls-12.html#jls-12.4.2' },
    { title: 'JVM Specification 17: creation and loading (class identity)', url: 'https://docs.oracle.com/javase/specs/jvms/se17/html/jvms-5.html#jvms-5.3' },
    { title: 'Spring Framework: singleton scope and GoF distinction', url: 'https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html#beans-factory-scopes-singleton' },
  ],
};
