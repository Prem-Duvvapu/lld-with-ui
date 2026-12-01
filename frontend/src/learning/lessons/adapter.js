import classModel from '../class-models/adapter';
import target from '../examples/adapter/MessageSender.java?raw';
import receipt from '../examples/adapter/DeliveryReceipt.java?raw';
import client from '../examples/adapter/AlertClient.java?raw';
import legacy from '../examples/adapter/LegacyPager.java?raw';
import adapter from '../examples/adapter/PagerAdapter.java?raw';
import demo from '../examples/adapter/AdapterDemo.java?raw';
import output from '../examples/adapter-output.txt?raw';
import snapshots from '../examples/adapter-snapshots.json';

export default {
  id: 'adapter', classModel,
  summary: 'Keep a client speaking its existing interface while translating an incompatible collaborator’s arguments and results. Trace validation, UTF-8 bytes and busy responses without disguising an arbitrary wrapper as Adapter.',
  prerequisites: 'Interfaces and Dependency: follow a client calling an interface and a constructor receiving a collaborator. The record is a small immutable result value; no external service or notification is invoked.',
  objectives: [
    'Identify Client, Target, Adapter and Adaptee, and explain the concrete incompatibility between their APIs.',
    'Trace recipient, payload and response translations, including validation precedence and significant whitespace.',
    'Distinguish interface adaptation from Decorator, Proxy and a Bridge with independently variable dimensions.',
  ],
  problem: 'An existing AlertClient calls MessageSender.send(recipient, message) and reads a DeliveryReceipt. A legacy pager instead requires post(byte[] payload, int mailbox) and returns 202 or 429. You can replace the injected sender, but cannot rewrite the client or legacy API. How can box:7 and a text message become the required arguments, and how can a busy numeric reply become the result the client already understands?',
  explanation: [
    { title: 'Make the plain call first', text: 'For one known-valid script, the first demo statement directly calls the pager with UTF-8 bytes for Hi and mailbox 7; it receives 202. This is sufficient when there is no reusable client contract. If both APIs are yours, implementing one agreed interface directly is often simpler. Repeating parsing and status handling in every caller becomes costly once an existing client must remain on MessageSender. The adapter localizes that translation. The sample direct call is not a general validation function and is not presented as safe for arbitrary input.' },
    { title: 'Name the roles and the mismatch', text: 'AlertClient is the Client and MessageSender is its Target. PagerAdapter implements that Target and retains a LegacyPager, the Adaptee. The signatures disagree in argument types, order and result: recipient String plus message String becomes message bytes plus mailbox int; a numeric status becomes DeliveryReceipt(accepted, destination). LegacyPager does not implement MessageSender, and a cast cannot make its post method satisfy send. This is an object adapter using composition. The final legacy class also prevents solving this example by subclassing it. Merely retaining another object would not establish Adapter without this incompatible boundary.' },
    { title: 'Trace a request through the unchanged client', text: 'Assembly passes new PagerAdapter(pager) to the existing AlertClient constructor. notify("box:7", " Hi ") calls send through MessageSender. The adapter validates the recipient spelling and message, encodes all four characters into four bytes, checks the byte limit, parses mailbox 7, then calls post(payload, 7) once. LegacyPager returns 202. The adapter returns accepted=true with destination box:7; the client produces queued for box:7 without knowing the integer mailbox or status. No strip or trim changes the spaces. For a busy pager, 429 maps to accepted=false and the same destination, so the same client returns busy for box:1. This says the attempt was refused; it does not retry, schedule delivery or throw a domain exception.' },
    { title: 'Define rejection order before touching the collaborator', text: 'The adapter first checks canonical recipient spelling box:1 through box:99: no leading zero, plus sign, whitespace or other prefix. Next it rejects null or Java-isBlank messages, then malformed Unicode, then encoded length above twelve UTF-8 bytes. Thus box:0 with null message reports the recipient error. Six é characters use twelve bytes and succeed; seven use fourteen and fail. Three emoji can also fit twelve bytes even though String.length counts six UTF-16 code units. A fresh CharsetEncoder checks well-formedness before String.getBytes, which otherwise replaces malformed input. The adapter preserves accepted text exactly. All these rejections happen before post, leaving calls and the last attempt unchanged. Null injected collaborators fail immediately at construction.' },
    { title: 'State what is preserved and what is lost', text: 'The mapping preserves the canonical recipient, exact valid message text and the accepted/busy distinction. It does not manufacture delivery confirmation, an ID, timestamps or a real network operation. LegacyPager records attempts, including busy attempts, and clones incoming byte membership; lastText returns an immutable String. Its raw byte API has no Unicode promise for arbitrary direct callers. The adapter supplies that stronger text guarantee. The response record contains only a boolean and a String, so no mutable payload is shared. An unknown future legacy status is an IllegalStateException for a broken integration promise, rather than silently treated as accepted or busy; the fixed simulated API only returns 202 and 429.' },
    { title: 'Compare Adapter, Decorator, Proxy and Bridge', text: 'Adapter reconciles incompatible interfaces. A Decorator normally keeps the same component contract while adding behavior, such as counting cache reads. A Proxy normally presents the subject contract while controlling access, such as authorization or lazy creation. Intent and actual contracts matter more than the shared wrapper shape: a class can combine roles, but a delegate field alone proves none of them. Bridge separates an abstraction family and an implementation family so each can evolve independently. This pager integration repairs one existing mismatch; it does not establish two independent variation axes. A Bridge implementor can later use an adapter to integrate an old API, so the patterns need not be exclusive.' },
    { title: 'Use the boundary when it pays for itself', text: 'Use an adapter for an unmodifiable library, legacy protocol or vendor interface when clients already depend on a stable contract. Add a second adapter if another provider has a genuinely different API; choose it at assembly without editing AlertClient. Avoid a target interface and wrapper for a single private call when direct use is clearer. Costs include translation code, another boundary to test and decisions about unsupported capabilities, failure mapping, encoding and ownership. An adapter cannot recover information absent from the old response or promise transactionality, idempotency, retries or thread safety. The mutable legacy attempt recorder is confined to one thread in this lesson.' },
    { title: 'Read a real wrapper as a contrast', text: 'The coverage audit established no verified production Adapter teaching mapping. CacheLibrary’s StatsDecorator is a useful source-backed contrast: it implements Cache and retains another Cache. Its get forwards the same key, returns the same value or null, and records hits or misses. Those are added statistics through the existing contract, not translation from an incompatible API. The focused Java test checks that bounded behavior using the actual production decorator and a simple Cache collaborator. Inspect the working cache module, then identify where an external incompatible store would need a separately specified adapter. That proposed extension is practice, not an existing repository feature.' },
  ],
  visual: { title: 'Translate arguments and results at one boundary', summary: 'Recorded Java results · UTF-8 byte counts · message whitespace is significant · no notification is sent', snapshots },
  code: [
    { filename: 'adapter/MessageSender.java', source: target },
    { filename: 'adapter/DeliveryReceipt.java', source: receipt },
    { filename: 'adapter/AlertClient.java', source: client },
    { filename: 'adapter/LegacyPager.java', source: legacy },
    { filename: 'adapter/PagerAdapter.java', source: adapter },
    { filename: 'adapter/AdapterDemo.java', source: demo },
  ],
  output,
  run: 'javac --release 17 -encoding UTF-8 -d out adapter/MessageSender.java adapter/DeliveryReceipt.java adapter/AlertClient.java adapter/LegacyPager.java adapter/PagerAdapter.java adapter/AdapterDemo.java\njava -Dfile.encoding=UTF-8 -cp out com.lld.learning.examples.adapter.AdapterDemo',
  quiz: {
    prompt: 'A fresh nonbusy pager is wrapped in PagerAdapter and AlertClient. First notify("box:0", null) is caught, then notify("box:7", "éééééé") runs. What happens?',
    options: [
      { id: 'order', text: 'Recipient error first; then queued for box:7, with one legacy call and twelve payload bytes', correct: true, feedback: 'Correct. Recipient validation precedes message validation and makes no legacy call. Six é characters encode to twelve bytes, so the second call succeeds once through the unchanged client.' },
      { id: 'null', text: 'Null-message error first; the second call succeeds with six bytes', feedback: 'The recipient guard wins for box:0 even when message is null. UTF-8 uses two bytes per é here, so the valid request has twelve bytes rather than six.' },
      { id: 'both', text: 'Both requests reach the pager, which rejects box:0 and accepts box:7', feedback: 'The adapter rejects box:0 before converting or invoking post. The legacy recorder therefore observes only the valid second request.' },
      { id: 'sticky', text: 'The first failure prevents the same client from sending again', feedback: 'No sticky failure state is stored by AlertClient or PagerAdapter. Rejection does not poison the dependency; the later valid request succeeds.' },
    ],
  },
  exercise: 'Adapt a fixed legacy thermometer readTenthsFahrenheit(int sensorNumber) -> int to a client-facing TemperatureSource.readCelsius(String sensorId) -> double without editing the client. Accept canonical sensor:1 through sensor:9. The legacy sentinel Integer.MIN_VALUE means unavailable; map it to a named unavailable exception before applying the conversion. Other integers are tenths of a Fahrenheit degree: compute Celsius as (value / 10.0 - 32) * 5 / 9. Do not round or truncate. Invalid sensor syntax must reject before any reading. Specify ownership and call counts; use a fake legacy device with deterministic values rather than hardware.',
  rubric: [
    'Name the existing client, Target, Adapter and incompatible Adaptee. Show the String-to-int argument conversion, int-to-double unit conversion and sentinel-to-exception result mapping.',
    'Keep the original client unchanged. Demonstrate readings 320 -> 0 Celsius, 2120 -> 100 and -400 -> -40, using a stated floating-point tolerance.',
    'Check sensor:1 and sensor:9; reject null, sensor:0, sensor:01, sensor:10 and surrounding whitespace before invoking the device. Test the sentinel before arithmetic.',
    'Use a recording collaborator to verify exactly one reading per valid call and zero on rejected syntax. Verify a successful call after a failure; do not add hidden retries or cached readings.',
    'Explain why a same-interface logging wrapper would be a Decorator contrast, and why this single API mismatch alone is not a two-dimension Bridge.',
  ],
  pitfalls: [
    'A wrapper, service facade, DTO conversion or interface implementation alone does not establish Adapter; identify the incompatible collaborator and stable client contract.',
    'Numeric transport acceptance is not proof of eventual delivery. Busy remains a normal result here, with no automatic retry.',
    'String.length is not a UTF-8 byte count. Do not trim accepted payloads or silently replace malformed Unicode.',
    'Delegation does not establish ownership destruction or thread safety. The legacy recorder has mutable single-threaded state.',
    'Illustration buttons select recorded Java results. Only running the displayed Java with a JVM executes the example.',
  ],
  module: {
    path: '/cachelibrary', title: 'Inspect a same-contract cache wrapper',
    text: 'No verified positive production Adapter mapping is claimed. StatsDecorator implements Cache<K,V> and retains a Cache<K,V> delegate. Its get forwards the key and returns the delegate result unchanged while updating hit/miss counters; put, remove, size and clear keep the same contract. AdapterLessonExampleTest checks actual StatsDecorator forwarding, returned object identity, null misses and counters. This is bounded Decorator contrast evidence, not proof of an incompatible external cache API, a Proxy access policy or a two-axis Bridge. As practice, sketch a separate adapter for an external store only after specifying its incompatible arguments, absence representation and errors; that store and adapter do not exist in this module.',
    sources: [
      'backend/src/main/java/com/lld/cachelibrary/cache/Cache.java',
      'backend/src/main/java/com/lld/cachelibrary/cache/StatsDecorator.java',
      'backend/src/main/java/com/lld/cachelibrary/cache/CacheStats.java',
      'backend/src/test/java/com/lld/learning/AdapterLessonExampleTest.java',
    ],
  },
  summaryPoints: [
    'Adapter preserves a client contract while translating a genuinely incompatible collaborator’s arguments and results.',
    'Define validation order, information loss and mutation boundaries explicitly; test rejected requests make no collaborator call.',
    'Choose pattern names from intent and verified contracts, not from the existence of a delegate field.',
  ],
  references: [
    { title: 'Gamma, Helm, Johnson and Vlissides: Adapter (publisher excerpt)', url: 'https://www.informit.com/articles/article.aspx?p=1398600' },
    { title: 'Java 17 String: getBytes(Charset) and replacement behavior', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html#getBytes(java.nio.charset.Charset)' },
    { title: 'Java 17 CharsetEncoder: malformed input and canEncode', url: 'https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/nio/charset/CharsetEncoder.html' },
  ],
};
