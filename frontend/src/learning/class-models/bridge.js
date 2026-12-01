export default {
  title: 'Shape hierarchy linked to a rendering family',
  summary: 'Circle and Rectangle extend Shape. Shape retains a Renderer interface link. TextRenderer and SvgRenderer implement the primitives, independently of the shape hierarchy.',
  classes: [{
    name: 'Shape', kind: 'public abstract class', source: 'bridge/Shape.java',
    description: 'Abstraction with mutable nonnegative position and a fixed implementor reference. draw is selected through the concrete shape subtype.',
    fields: ['- renderer: Renderer {final}', '- x: int', '- y: int'],
    methods: ['# Shape(renderer: Renderer, x: int, y: int)', '+ moveTo(x: int, y: int): void {final}', '+ x(): int {final}', '+ y(): int {final}', '# renderer(): Renderer {final}', '+ draw(): String {abstract}'],
  }, {
    name: 'Circle', kind: 'public final class', source: 'bridge/Circle.java',
    description: 'Refined abstraction: stores a positive radius and supplies circle geometry to the inherited implementor link.',
    fields: ['- radius: int {final}'],
    methods: ['+ Circle(renderer: Renderer, x: int, y: int, radius: int)', '+ radius(): int', '+ draw(): String'],
  }, {
    name: 'Rectangle', kind: 'public final class', source: 'bridge/Rectangle.java',
    description: 'Refined abstraction: stores positive width and height and supplies rectangle geometry to the inherited implementor link.',
    fields: ['- width: int {final}', '- height: int {final}'],
    methods: ['+ Rectangle(renderer: Renderer, x: int, y: int, width: int, height: int)', '+ width(): int', '+ height(): int', '+ draw(): String'],
  }, {
    name: 'Renderer', kind: 'public interface', source: 'bridge/Renderer.java',
    description: 'Implementor primitive vocabulary; valid coordinates and sizes are preconditions. Returns strings and accepts no Shape objects.',
    fields: [],
    methods: ['+ circle(x: int, y: int, radius: int): String', '+ rectangle(x: int, y: int, width: int, height: int): String'],
  }, {
    name: 'TextRenderer', kind: 'public final class', source: 'bridge/TextRenderer.java',
    description: 'Stateless concrete implementor returning human-readable geometry text. It performs no console or file writes.',
    fields: [],
    methods: ['+ circle(x: int, y: int, radius: int): String', '+ rectangle(x: int, y: int, width: int, height: int): String'],
  }, {
    name: 'SvgRenderer', kind: 'public final class', source: 'bridge/SvgRenderer.java',
    description: 'Stateless concrete implementor returning numeric SVG fragments as text. No browser DOM or complete SVG document is created.',
    fields: [],
    methods: ['+ circle(x: int, y: int, radius: int): String', '+ rectangle(x: int, y: int, width: int, height: int): String'],
  }],
  relationships: [{
    from: 'Circle', to: 'Shape', kind: 'Generalization',
    explanation: 'Circle extends Shape, inherits movement and the implementor access method, and overrides draw using circle geometry.',
    multiplicity: 'Generalization relates types; no instance-count multiplicity is asserted.',
    navigation: 'Hollow triangle points to the Shape superclass.',
  }, {
    from: 'Rectangle', to: 'Shape', kind: 'Generalization',
    explanation: 'Rectangle extends the same abstraction, but its draw implementation supplies width and height to the rectangle primitive.',
    multiplicity: 'Generalization relates types; no instance-count multiplicity is asserted.',
    navigation: 'Hollow triangle points to Shape, independently of renderer choice.',
  }, {
    from: 'Shape', to: 'Renderer', kind: 'Association',
    explanation: 'Shape retains one nonnull Renderer in a final field. The same stateless implementor may be supplied to several shapes; the link imposes no exclusive ownership or renderer deletion.',
    multiplicity: 'Each successfully constructed Shape has exactly 1 Renderer. A Renderer may be referenced by 0..* Shapes.',
    navigation: 'Shape → Renderer through renderer(). Renderer retains no Shape reference.',
  }, {
    from: 'TextRenderer', to: 'Renderer', kind: 'Realization',
    explanation: 'TextRenderer implements both renderer primitives as readable text; it neither extends Shape nor stores shape state.',
    multiplicity: 'Realization relates types; no instance-count multiplicity is asserted.',
    navigation: 'Dashed line and hollow triangle point to the Renderer interface.',
  }, {
    from: 'SvgRenderer', to: 'Renderer', kind: 'Realization',
    explanation: 'SvgRenderer implements the same primitives with SVG-fragment strings. Existing shapes can use it without format-specific subclasses.',
    multiplicity: 'Realization relates types; no instance-count multiplicity is asserted.',
    navigation: 'Dashed line and hollow triangle point to Renderer.',
  }],
  notes: [
    'These six canonical model declarations form two variation dimensions. BridgeDemo, JDK String/Objects and independent extension-test types are omitted from this curated source view.',
    'Select each connector to inspect the two endpoint boxes; the complete normal-size transcript always retains every type, member and relationship.',
    'renderer is declared only on Shape. Circle and Rectangle use the inherited protected accessor; do not duplicate the association or draw a composition diamond from each subclass.',
    'Generalization and realization have different line styles. Association is a retained field with stated navigation, not an assertion of bidirectional links or UML ownership.',
    'The model records source structure. Bridge intent also depends on the independently exercised combinations and bounded extension behavior, not merely the shape of this diagram.',
  ],
};
