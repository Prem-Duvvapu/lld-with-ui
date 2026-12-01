import classModel from '../class-models/iterator';
import source0 from '../examples/iterator/ReadingList.java?raw';
import source1 from '../examples/iterator/TitleIterator.java?raw';
import source2 from '../examples/iterator/IteratorDemo.java?raw';
import output from '../examples/iterator-output.txt?raw';
import snapshots from '../examples/iterator-snapshots.json';

export default {
  "id": "iterator",
  "summary": "Hide collection storage behind Iterable and Iterator, then specify ordering, independent cursors, snapshot timing, exhaustion and unsupported removal.",
  "prerequisites": "Interfaces and Encapsulation. Recognize a public protocol and private mutable state; no Streams or custom framework is required.",
  "objectives": [
    "Distinguish an aggregate, a traversal protocol and one independent cursor.",
    "Predict old and fresh traversals across mutation, including empty inputs, duplicates and whitespace.",
    "Specify hasNext, next and remove separately, with honest snapshot, lifetime and concurrency limits."
  ],
  "problem": "A reading desk lets staff edit titles while two reports walk the list independently. Returning the backing ArrayList gives reports mutation authority and ties callers to indexed storage. For a fixed local pair, IteratorDemo first uses a direct array and indexes it; that is enough without a collection boundary. ReadingList instead offers Iterable<String> to clients needing independent traversals. Its TitleIterator captures insertion-ordered membership at iterator creation, so an already-open report stays stable while staff change the live list.",
  "explanation": [
    {
      "title": "Execute the direct alternative first",
      "text": "The first demo statement traverses the local array containing \"  Maps  \" and \"Locks\". A normal indexed loop or direct access is sufficient for one local array. A safe List.copyOf view with a standard for-each is another sensible solution. This custom cursor exposes the protocol for learning; it is not a recommendation to replace JDK iterators everywhere. Returning private mutable storage would instead let callers bypass validation."
    },
    {
      "title": "Map the aggregate, protocol and cursor",
      "text": "ReadingList is the concrete aggregate implementing java.lang.Iterable<String>. iterator constructs a new TitleIterator, the concrete java.util.Iterator<String>, returned through the standard interface. Each cursor holds a private List.copyOf membership snapshot and its own integer position. Clients call hasNext and next without naming ArrayList or an index. Enhanced for obtains an iterator and uses these operations. The class model omits external JDK contracts as source nodes and describes their realization in text; it invents no application interface."
    },
    {
      "title": "Capture membership at creation",
      "text": "Titles are nonnull and nonblank, preserve significant whitespace, allow duplicates and retain insertion order. A snapshot is taken when iterator is called, not on the first next. Removing the live first title and appending Queues changes fresh traversal while old still returns Locks from its earlier membership. Two iterators over the same membership have independent positions. No cursor points back to the live list. Exhaustion never restarts an old cursor; a newly created cursor starts independently."
    },
    {
      "title": "Peeking, advancing and exhaustion are different",
      "text": "hasNext is a comparison and does not consume anything. next works without a preceding peek, advances only for an available element and throws NoSuchElementException with reading list exhausted when no element remains. It never returns null as an end marker. Empty snapshots start exhausted; repeated exhaustion leaves state unchanged. cursor cannot overflow through valid traversal because it advances only while below the int-valued list size."
    },
    {
      "title": "Choose an explicit remove contract",
      "text": "Iterator.remove is optional. This read-only cursor always throws UnsupportedOperationException with snapshot is read-only, before next, after next and after exhaustion. This differs from a mutable iterator using IllegalStateException for a wrongly timed removal. ReadingList.removeAt is a separate live mutation; invalid indexes throw IndexOutOfBoundsException without changing membership. Blank and null additions reject before mutation. No rejected action changes another cursor or the live list."
    },
    {
      "title": "Bound copying, lifetime and concurrency",
      "text": "List.copyOf copies membership references, not arbitrary element graphs. Immutable Strings make shared content stable; mutable Book elements would need a separate content-copy policy. Capture costs O(n) time and membership space; hasNext and next are O(1). An iterator retains its whole snapshot, including consumed entries, until unreachable. There is no close operation or external resource. Both collection and cursor are thread confined: this is neither concurrent capture, a fail-fast policy nor synchronization."
    },
    {
      "title": "Use and compare by purpose",
      "text": "Use snapshots for stable historical membership when copying is affordable. Prefer direct loops or existing JDK traversal for short local work. A live or resource-backed cursor needs a separate mutation and cleanup protocol. Iterable supplies traversals; Iterator holds one position; a collection view is a separate data API. Strategy selects an algorithm, while Iterator controls traversal. Consuming an existing JDK iterator in a cache is usage evidence, not evidence that the application defines its own cursor. Streams provide a different pipeline API and can obtain traversal from existing collections."
    }
  ],
  "quiz": {
    "prompt": "A list contains A, B, A. Create i, consume i.next(), remove live index 1, append C, then create j. What are the remaining i values and all j values?",
    "options": [
      {
        "id": "snapshot",
        "text": "i: B, A; j: A, A, C",
        "correct": true,
        "feedback": "Correct. i captured the original membership and consumed its first A. j captures the later membership. Duplicates remain ordered."
      },
      {
        "id": "live",
        "text": "i: A, C; j: A, A, C",
        "feedback": "That treats i as a live indexed view. Its copied membership still contains B and excludes the later C."
      },
      {
        "id": "shared",
        "text": "i: B, A; j: B, A",
        "feedback": "j has its own position and a newer snapshot; it does not reuse the consumed prefix of i."
      },
      {
        "id": "set",
        "text": "i: B; j: A, C",
        "feedback": "This is a sequence, not a Set. Repeated A entries are not deduplicated."
      }
    ]
  },
  "exercise": "Implement a separate snapshot iterator for a workshop waitlist of immutable Ticket(code, priority) records. Validate nonblank code and priority 0 through 9 before adding. Preserve exact code whitespace, duplicate codes and insertion order. Offer Iterable<Ticket>, add and cancelAt(index), with no mutable backing-list access. Compare a direct local for-each first. Create a cursor before cancellation and another after an append, then interleave them. Keep remove unsupported. Explain what changes if Ticket instead contains a mutable attendee object; choose a content-copy policy explicitly.",
  "rubric": [
    "Independently assert old and new sequences after cancelling the middle of three tickets and appending a fourth, including duplicate codes and significant whitespace.",
    "Interleave two cursors over the same membership and prove neither advances the other. Repeated hasNext must not advance; next without a peek must work.",
    "Test empty input, repeated exhaustion, and remove before next, after next and after exhaustion; assert exact exception types and unchanged live membership.",
    "Reject null ticket, blank code, invalid priority and invalid index before mutation. Verify subsequent valid traversals after each failure.",
    "Explain O(n) capture, O(1) cursor operations, snapshot retention, shallow immutable-element sharing and the absence of concurrent capture or resource cleanup."
  ],
  "pitfalls": [
    "Capture happens at iterator creation, not at first next.",
    "Snapshot membership does not deep-copy mutable element content or make concurrent capture safe.",
    "Unsupported remove is an intentional optional-operation policy, independent of cursor position.",
    "Using JDK Iterator does not establish a custom application Iterator implementation."
  ],
  "module": {
    "path": "/cachelibrary",
    "title": "Inspect Cache iterator consumption",
    "text": "E07 is usage evidence. FifoEvictionPolicy keeps a LinkedHashSet and consumes insertionOrder.iterator().next() when nonempty; onAccess does nothing. LruEvictionPolicy keeps an access-order LinkedHashMap, updates order with get on access and consumes order.keySet().iterator().next(). Neither defines a custom Iterator or this lesson’s snapshot protocol. Candidate lookup does not remove the victim. Dedicated tests instantiate both real policies and verify empty results, FIFO versus access ordering and repeated candidate reads. This lesson changes no cache behavior.",
    "sources": [
      "backend/src/main/java/com/lld/cachelibrary/strategy/FifoEvictionPolicy.java",
      "backend/src/main/java/com/lld/cachelibrary/strategy/LruEvictionPolicy.java"
    ]
  },
  "summaryPoints": [
    "Iterable supplies independent traversals; Iterator separates one cursor from collection representation.",
    "Ordering, capture timing, exhaustion and optional mutation are chosen contracts.",
    "The teaching cursor snapshots immutable Strings; Cache consumes standard-library iterators."
  ],
  "references": [
    {
      "title": "Java 17 Iterator contract",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Iterator.html"
    },
    {
      "title": "Java 17 Iterable contract",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Iterable.html"
    }
  ],
  "run": "javac --release 17 -d out iterator/ReadingList.java iterator/TitleIterator.java iterator/IteratorDemo.java\njava -cp out com.lld.learning.examples.iterator.IteratorDemo"
,
 classModel, output,
 visual: { title: 'Two cursors across one live-list edit', summary: 'Recorded canonical Java results · step selection does not execute Java', snapshots },
 code: [{ filename: 'iterator/ReadingList.java', source: source0 }, { filename: 'iterator/TitleIterator.java', source: source1 }, { filename: 'iterator/IteratorDemo.java', source: source2 }]
};
