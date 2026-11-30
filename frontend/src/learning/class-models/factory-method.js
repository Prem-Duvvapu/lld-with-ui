export default {
  "title": "Creator overrides inside an inherited export workflow",
  "summary": "The creator hierarchy varies construction; the independent product hierarchy varies rendering. ExportJob uses the Document contract. SimpleDocumentFactory is a centralized selector shown only for comparison.",
  "classes": [
    {
      "name": "ExportJob",
      "kind": "public abstract class",
      "source": "factorymethod/ExportJob.java",
      "description": "Creator with the final common workflow and an abstract instance creation hook. It retains no product.",
      "fields": [],
      "methods": [
        "+ export(title: String): String {final}",
        "# createDocument(): Document {abstract}"
      ]
    },
    {
      "name": "TextExportJob",
      "kind": "public final class",
      "source": "factorymethod/TextExportJob.java",
      "description": "ConcreteCreator constructing a TextDocument; export is inherited.",
      "fields": [],
      "methods": [
        "# createDocument(): Document"
      ]
    },
    {
      "name": "BracketExportJob",
      "kind": "public final class",
      "source": "factorymethod/BracketExportJob.java",
      "description": "ConcreteCreator constructing a BracketDocument; export is inherited.",
      "fields": [],
      "methods": [
        "# createDocument(): Document"
      ]
    },
    {
      "name": "Document",
      "kind": "public interface",
      "source": "factorymethod/Document.java",
      "description": "Product role: render a nonblank, stripped title with no I/O or retained title state.",
      "fields": [],
      "methods": [
        "+ render(title: String): String {abstract}"
      ]
    },
    {
      "name": "TextDocument",
      "kind": "public final class",
      "source": "factorymethod/TextDocument.java",
      "description": "ConcreteProduct returning text: followed by the supplied title.",
      "fields": [],
      "methods": [
        "+ render(title: String): String"
      ]
    },
    {
      "name": "BracketDocument",
      "kind": "public final class",
      "source": "factorymethod/BracketDocument.java",
      "description": "ConcreteProduct surrounding the supplied title with square brackets.",
      "fields": [],
      "methods": [
        "+ render(title: String): String"
      ]
    },
    {
      "name": "SimpleDocumentFactory",
      "kind": "public final class",
      "source": "factorymethod/SimpleDocumentFactory.java",
      "description": "Comparison selector with a closed string switch, separate from the creator hierarchy.",
      "fields": [],
      "methods": [
        "+ create(style: String): Document"
      ]
    }
  ],
  "relationships": [
    {
      "from": "TextExportJob",
      "to": "ExportJob",
      "kind": "Generalization",
      "explanation": "TextExportJob extends ExportJob and overrides createDocument; it inherits export rather than copying its workflow."
    },
    {
      "from": "BracketExportJob",
      "to": "ExportJob",
      "kind": "Generalization",
      "explanation": "BracketExportJob extends ExportJob and overrides creation with a different concrete product."
    },
    {
      "from": "TextDocument",
      "to": "Document",
      "kind": "Realization",
      "explanation": "TextDocument implements the render operation of Document."
    },
    {
      "from": "BracketDocument",
      "to": "Document",
      "kind": "Realization",
      "explanation": "BracketDocument implements the same product role with bracket formatting."
    },
    {
      "from": "ExportJob",
      "to": "Document",
      "kind": "Dependency",
      "explanation": "export stores the hook result only in a local Document variable and calls render; createDocument also names Document as its return contract."
    },
    {
      "from": "TextExportJob",
      "to": "TextDocument",
      "kind": "Dependency",
      "explanation": "The creation override constructs a new TextDocument each time it is invoked."
    },
    {
      "from": "BracketExportJob",
      "to": "BracketDocument",
      "kind": "Dependency",
      "explanation": "The creation override constructs a new BracketDocument each time it is invoked."
    },
    {
      "from": "SimpleDocumentFactory",
      "to": "Document",
      "kind": "Dependency",
      "explanation": "The simple selector returns the Document contract; it is not a subtype of ExportJob and does not run export."
    }
  ],
  "notes": [
    "Both hierarchies matter: a product realization alone does not show where creation is deferred. Select the creator generalization and construction dependency as well as the product realization.",
    "No association or ownership diamond is drawn for a local product variable. These classes declare no fields; successful export results are Strings, not persistent document records.",
    "The simple selector also constructs TextDocument and BracketDocument in its switch. Those two construction dependencies, JDK types, implicit constructors and FactoryMethodDemo trace plumbing are omitted from this focused view.",
    "Final export fixes that method body; it does not prove the creation hook returns a valid product or that every product meets its behavioral promise. Fresh creation is behavior of the shown hooks, not a universal Factory Method guarantee.",
    "Generalization and realization use triangles toward the base/interface; construction/use dependencies use dashed open arrows toward the supplier. All listed members and relationships remain in the complete text alternative."
  ]
};
