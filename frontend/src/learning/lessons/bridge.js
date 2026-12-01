import classModel from '../class-models/bridge';
import rendererSource from '../examples/bridge/Renderer.java?raw';
import shapeSource from '../examples/bridge/Shape.java?raw';
import circleSource from '../examples/bridge/Circle.java?raw';
import rectangleSource from '../examples/bridge/Rectangle.java?raw';
import textSource from '../examples/bridge/TextRenderer.java?raw';
import svgSource from '../examples/bridge/SvgRenderer.java?raw';
import demoSource from '../examples/bridge/BridgeDemo.java?raw';
import output from '../examples/bridge-output.txt?raw';
import snapshots from '../examples/bridge-snapshots.json';

export default {
  id: 'bridge',
  classModel,
  summary: 'Separate shape behavior from rendering format. Combine Circle and Rectangle with text and SVG implementors, then trace how a third variant on either side can use the existing contract.',
  prerequisites: 'Abstraction and Composition. An abstract Shape defines the client contract; a retained Renderer supplies lower-level operations. The retained link here is an association, not exclusive lifecycle ownership.',
  objectives: [
    'Find two actual dimensions of variation before introducing Bridge.',
    'Trace abstraction dispatch followed by implementor dispatch through a retained interface reference.',
    'Extend each dimension independently and identify when a new primitive would force coordinated changes.',
  ],
  problem: 'A diagram export tool needs circles and rectangles in both readable text and SVG fragment form. Positions can move, but radius and rectangle dimensions remain fixed. A plain first solution is one class per required pair: TextCircle, SvgCircle, TextRectangle and SvgRectangle. That is easy to follow with one shape and one output format. Once both dimensions vary, a third shape needs another class for each format, and a third format needs one for each shape. Repeated geometry or formatting changes can drift across the pairs. We will keep shape state separate from the string-producing format operations. This is a small Java teaching model: it writes no files, opens no canvas, and renders no SVG in the browser.',
  explanation: [
    { title: 'Name both dimensions before splitting', text: 'The first demo lines concatenate one known-valid circle’s coordinates and radius into readable text, with no interface or inheritance. That is enough for a one-off output. The two dimensions introduced by the growing requirement are shape behavior and output format. Circle and Rectangle provide shape-specific draw behavior while sharing movement through Shape. TextRenderer and SvgRenderer provide format-specific implementations of the same primitive operations. Two shape variants times two formats give four usable pairings. With three of each there are nine pairings, but only three refined shape classes and three concrete renderer classes, plus the two contracts and client wiring. This count excludes helpers and does not guarantee fewer total lines for every small program. If the requirement is permanently one circle in one format, a direct class is simpler; possible future variation alone does not justify this split.' },
    { title: 'Identify the Bridge roles', text: 'Shape is the Abstraction, exposing draw and movement to the client. Circle and Rectangle are RefinedAbstractions. Renderer is the Implementor interface; its operations take primitive geometry rather than Shape objects. TextRenderer and SvgRenderer are ConcreteImplementors. Shape retains one Renderer supplied by the construction client. The abstraction hierarchy and implementor family have separate responsibilities. Bridge is the design intent of supporting both dimensions through that link; merely extracting an interface or storing a delegate does not establish it.' },
    { title: 'Trace two separate dispatches', text: 'BridgeDemo constructs all four pairs, then iterates using Shape references. Calling draw on circleSvg first selects Circle.draw through overriding. Circle obtains its inherited coordinates and radius and calls renderer().circle. That second interface call selects SvgRenderer.circle, which returns a numeric SVG fragment. A Rectangle instead calls rectangle with its own width and height. No shape checks instanceof SvgRenderer or switches on format, and renderers receive no Shape to downcast. The construction site still knows the chosen concrete classes; Bridge does not remove the need to select and wire them.' },
    { title: 'Keep state and ownership precise', text: 'Each Shape stores its own x and y and one final Renderer link. Circle stores final radius; Rectangle stores final width and height. The demo shares the same text object between two shapes, but neither shape owns or deletes it. The class model therefore uses a retained association. Both built-in renderers are stateless, so moving circleText does not move rectangleText. Shape itself is mutable and has no synchronization: sharing a stateless renderer does not make concurrent draw and movement safe. A final renderer field fixes this object’s pairing after construction; the example deliberately offers no runtime renderer setter. Another design could support replacement, but it would need its own lifecycle contract.' },
    { title: 'Validate before changing either coordinate', text: 'Coordinates must be nonnegative; circle radius and rectangle dimensions must be positive. Zero is a valid coordinate and an invalid size. Shape rejects a null renderer with NullPointerException and the message renderer is required. Movement validates both inputs before assigning either, so a rejected moveTo(20, -1) after (9,10) retains (9,10), rather than leaving the partial (20,10). Constructors reject invalid inputs before an object is returned. Renderer primitive callers are responsible for the documented valid-geometry precondition; formatters do not duplicate shape validation. This model imposes no canvas size or clipping rule: a circle may extend left of its center or outside a future viewport. Integers are formatted directly without coordinate arithmetic, I/O or resource allocation.' },
    { title: 'Extend one dimension without editing the other', text: 'A new shape that can express its drawing through circle and rectangle can extend Shape and reuse both renderers. The independent Java client tests a Ring made from two circle primitives. A third Renderer implementation supplies both existing primitives and immediately works with Circle, Rectangle and Ring. These extension types exist in the test client, not hidden production code. Each addition needs one class and construction wiring; the six existing model types need zero edits. However, a true triangle primitive is absent. Adding triangle to Renderer would require changing every implementor and then adding a triangle abstraction. Independence is bounded by the shared primitive vocabulary, not a promise that arbitrary new features never affect existing code.' },
    { title: 'Compare Bridge, Adapter and Strategy by intent', text: 'Bridge deliberately separates two varying dimensions. Adapter translates an existing incompatible collaborator into a required interface; this example has no legacy API mismatch to translate. A future legacy SVG library could sit behind an adapter implementing Renderer while the Bridge remains. Strategy selects an interchangeable policy for a task. Renderer implementations are interchangeable too, so the distinction cannot be proved by a field-and-interface diagram alone. Here the reason for the retained link is that a shape hierarchy and a format family both evolve. In a service with one varying pricing algorithm and no independently refined abstraction hierarchy, Strategy is the clearer claim. None of these names implies a framework proxy, automatic thread safety, performance improvement or complete binary compatibility.' },
  ],
  visual: {
    title: 'Four pairings and one preserved position',
    summary: 'Recorded Java results · draw is returned text, including literal SVG fragments · step selection does not execute Java',
    snapshots,
  },
  code: [
    { filename: 'bridge/Renderer.java', source: rendererSource },
    { filename: 'bridge/Shape.java', source: shapeSource },
    { filename: 'bridge/Circle.java', source: circleSource },
    { filename: 'bridge/Rectangle.java', source: rectangleSource },
    { filename: 'bridge/TextRenderer.java', source: textSource },
    { filename: 'bridge/SvgRenderer.java', source: svgSource },
    { filename: 'bridge/BridgeDemo.java', source: demoSource },
  ],
  output,
  run: 'javac --release 17 -d out bridge/Renderer.java bridge/Shape.java bridge/Circle.java bridge/Rectangle.java bridge/TextRenderer.java bridge/SvgRenderer.java bridge/BridgeDemo.java\njava -cp out com.lld.learning.examples.bridge.BridgeDemo',
  quiz: {
    prompt: 'Circle c and Rectangle r share one TextRenderer. Initially c is at (1,2), radius 3, and r is at (4,5), width 6, height 7. c.moveTo(8,9) succeeds; c.moveTo(20,-1) is caught. What do c.draw() and r.draw() return?',
    options: [
      { id: 'independent', text: 'circle at (8,9), radius=3; rectangle at (4,5), width=6, height=7', correct: true, feedback: 'Correct. Both coordinates validate before either assignment, so the rejected move preserves (8,9). Position belongs to each shape; the shared text renderer retains no geometry.' },
      { id: 'partial', text: 'circle at (20,9), radius=3; rectangle at (4,5), width=6, height=7', feedback: 'The guard checks x and y together before writing either field. An invalid y therefore prevents x=20 from being assigned.' },
      { id: 'shared', text: 'circle at (8,9), radius=3; rectangle at (8,9), width=6, height=7', feedback: 'Sharing Renderer does not share Shape state. Rectangle keeps its own inherited fields, and TextRenderer stores neither coordinates nor a last shape.' },
      { id: 'format', text: '<circle cx="8" cy="9" r="3" />; <rect x="4" y="5" width="6" height="7" />', feedback: 'Movement does not choose a new format. Both objects retain TextRenderer, so their draw methods still return readable text rather than SVG fragments.' },
    ],
  },
  exercise: 'Design a separate Bridge for desk notices. Notice retains a NoticeRenderer with one operation line(String text). PickupNotice returns one line containing "Pickup: " plus a nonblank orderId. ExpiryNotice returns two lines joined by a newline: "Expires: " plus the orderId, then "Minutes: " plus a positive remainingMinutes. PlainNoticeRenderer returns its input unchanged; BracketNoticeRenderer surrounds it with [ and ]. The notices choose their lines, while renderers know no notice subtype. Validate orderId and minutes at construction; reject null renderers and document that no notifications are sent. Exercise all four pairings. Then add a DelayedNotice using the existing line primitive and a UpperNoticeRenderer using String.toUpperCase(Locale.ROOT). Count new classes, construction-site edits and changes to existing classes separately.',
  rubric: [
    'Show the plain per-pair alternative and identify notice behavior versus per-line format as the two actual dimensions. Explain when a single direct class would suffice.',
    'Use a retained interface link with abstraction inheritance and implementor realization; do not add per-pair classes, renderer-type switches, or implementor downcasts to notice subtypes.',
    'Independently assert all four outputs, including the two separately bracketed expiry lines. Test blank/null orderId, zero/negative minutes and null renderer; constructor rejection must expose no usable partial notice.',
    'Add DelayedNotice and UpperNoticeRenderer as one class each. Pair each new type with all applicable existing variants and count edits honestly: client wiring changes; existing contracts and variants need none while line remains sufficient.',
    'Share one stateless renderer across two notices and show no retained notice state. Explain why adding a new required rich-text primitive could force every renderer to change, and why an incompatible third-party API might additionally need Adapter.',
  ],
  pitfalls: [
    'Two varying policies do not by themselves prove Bridge. Identify the abstraction variants and the implementor dimension they use.',
    'Bridge uses composition of collaborators in the everyday sense; a Java field alone does not establish UML lifecycle composition.',
    'The six model types support four pairings; that is not four subclasses plus a renderer per subclass. Construction wiring still chooses concrete participants.',
    'The primitive interface is a boundary with costs. A shape requiring an absent primitive can force changes to all implementors.',
    'SVG fragments here are escaped code text in the lesson, not browser SVG nodes, a full SVG document, or an exported file. Recorded steps are not a JVM session.',
  ],
  module: {
    path: '/parking-lot', title: 'Compare the Parking strategy boundaries',
    text: 'This is source inspection and practice, not a verified production Bridge mapping. E23 in LLD_CURRICULUM_COVERAGE.md records that no suitable two-dimension Bridge teaching mapping was established; that is an evidence limit, not proof of absence. In ParkingLotService, entry resolves SpotAssignmentStrategy and passes it to repository.occupySpot; scanTicket resolves PricingStrategy and calls calculatePrice on a detached ticket. Spot assignment and pricing vary as distinct policies, but those two interfaces alone do not establish a refined-abstraction hierarchy connected to an implementor family. Inspect the listed callers and contracts and explain that missing evidence. Keep the new Shape/Renderer teaching model separate from the live parking implementation; this lesson changes no parking business behavior.',
    sources: [
      'backend/src/main/java/com/lld/parkinglot/service/ParkingLotService.java',
      'backend/src/main/java/com/lld/parkinglot/strategy/SpotAssignmentStrategy.java',
      'backend/src/main/java/com/lld/parkinglot/strategy/PricingStrategy.java',
      'LLD_CURRICULUM_COVERAGE.md',
    ],
  },
  summaryPoints: [
    'Bridge supports two dimensions through an abstraction-to-implementor link; prove the combinations and the intent.',
    'Shape dispatch selects geometry behavior, then Renderer dispatch selects format; shared format objects do not share positions.',
    'Independent extensions work within the primitive contract. New primitive requirements and resource or concurrency rules need separate design.',
  ],
  references: [
    { title: 'Design Patterns: Bridge intent, roles and tradeoffs (McGill-hosted book excerpt)', url: 'https://www.cs.mcgill.ca/~hv/classes/SoftwareDesign/designPatterns/hires/pat4b.htm' },
    { title: 'Oracle Java 17 API: Objects.requireNonNull constructor validation', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Objects.html#requireNonNull(T,java.lang.String)' },
  ],
};
