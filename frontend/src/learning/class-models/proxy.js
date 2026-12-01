export default {
  "title": "Same-contract access with a lazy delegate",
  "summary": "Both store and proxy implement Report. The proxy validates and authorizes before creating a delegate; only successful construction is cached.",
  "classes": [
    {
      "name": "Report",
      "kind": "public interface",
      "source": "proxy/Report.java",
      "description": "Subject contract used by clients: exact nonblank ID reads, with documented input/access/availability failures. No content mutation. ",
      "fields": [],
      "methods": [
        "+ read(reportId: String): String"
      ]
    },
    {
      "name": "ReportStore",
      "kind": "public final class",
      "source": "proxy/ReportStore.java",
      "description": "Real subject: immutable snapshot of caller-supplied report text, with exact-key lookup.",
      "fields": [
        "- reports: Map<String, String> {final}"
      ],
      "methods": [
        "+ ReportStore(reports: Map<String, String>)",
        "~ requireId(id: String): void {static}",
        "+ read(reportId: String): String"
      ]
    },
    {
      "name": "LazyReportProxy",
      "kind": "public final class",
      "source": "proxy/LazyReportProxy.java",
      "description": "Proxy: fixed per-instance access policy, lazy subject acquisition and retained successful delegate.",
      "fields": [
        "- allowed: boolean {final}",
        "- factory: Supplier<? extends Report> {final}",
        "- delegate: Report"
      ],
      "methods": [
        "+ LazyReportProxy(allowed: boolean, factory: Supplier<? extends Report>)",
        "+ read(reportId: String): String"
      ]
    }
  ],
  "relationships": [
    {
      "to": "Report",
      "kind": "Realization",
      "explanation": "The store implements the same read signature used by the proxy and its clients. Realization alone does not prove all behavioral promises.",
      "multiplicity": "A store can serve 0..* calls through Report references.",
      "navigation": "Implementation → subject contract.",
      "from": "ReportStore"
    },
    {
      "to": "Report",
      "kind": "Realization",
      "explanation": "A client holding Report can call either implementation without changing its required method. Access refusal is permitted by the documented contract.",
      "multiplicity": "A proxy can serve 0..* calls through Report references.",
      "navigation": "Implementation → subject contract.",
      "from": "LazyReportProxy"
    },
    {
      "to": "ReportStore",
      "kind": "Dependency",
      "explanation": "The proxy calls the package-visible static ID guard before authorization. It does not require the factory to return this particular implementation.",
      "multiplicity": "One validation call per read; no retained ReportStore-typed field.",
      "navigation": "Proxy → store validation helper only.",
      "from": "LazyReportProxy"
    },
    {
      "to": "Report",
      "kind": "Association",
      "explanation": "The nullable delegate field retains a successfully supplied Report. Factory exceptions/null leave it absent; delegate read failures leave it retained.",
      "multiplicity": "Each proxy → 0..1 delegate; a supplied Report may serve 0..* proxies because Supplier need not return a distinct object.",
      "navigation": "Proxy → delegate; no reverse proxy reference is required.",
      "from": "LazyReportProxy"
    }
  ],
  "notes": [
    "The demo client, Supplier and Map boxes are omitted. The final supplier field is retained but has no curated JDK box in this view.",
    "The two Proxy → Report relationships have different meanings: realization states implements; association describes the optional retained delegate field.",
    "Dependency on ReportStore is limited to shared ID validation. The actual delegate dispatch uses Report; an independent test supplies a different implementation.",
    "This source view promises neither exclusive delegate ownership nor resource cleanup. Supplier may return a shared object, and neither subject implementation opens a resource.",
    "The proxy is single-thread confined and authorization is fixed, not revocable. Same method signatures do not make arbitrary new access restrictions behaviorally safe."
  ]
};
