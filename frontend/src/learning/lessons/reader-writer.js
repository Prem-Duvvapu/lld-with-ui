import classModel from '../class-models/reader-writer';
import source0 from '../examples/readerwriter/SnapshotStore.java?raw';
import source1 from '../examples/readerwriter/ReaderWriterExperiment.java?raw';
import source2 from '../examples/readerwriter/ReaderWriterDemo.java?raw';
import output from '../examples/reader-writer-output.txt?raw';
import snapshots from '../examples/reader-writer-snapshots.json';

export default {
  "summary": "Share read access, exclude writes and retain detached immutable snapshots with explicit downgrade, upgrade-refusal and fairness boundaries.",
  "prerequisites": "Mutex and Locking Granularity: exclusive ownership, invariants and critical-section boundaries.",
  "objectives": [
    "Prove overlapping held readers and exclusion by actual locks.",
    "Distinguish safe downgrade from unsafe upgrade.",
    "Separate fair admission, immutable snapshots and scheduling guarantees."
  ],
  "problem": "A snapshot store serves many readers and occasional whole-map replacements. A local map works for one sequential owner, while one exclusive lock would serialize every read. Use shared read access only after defining which operations truly read and which mutate the complete invariant.",
  "explanation": [
    {
      "title": "Define the store invariant",
      "text": "SnapshotStore accepts nonblank String keys and nonnegative Integer values. Replacement validates and copies input before installing a complete map under write lock. Map.copyOf rejects null keys and values. Invalid input preserves stored state. This is a whole-store replacement, not an independent per-key transaction. Input must not be concurrently modified while being copied. Returned maps are detached immutable snapshots; they remain readable after a lease closes and later replacements cannot change them."
    },
    {
      "title": "Share only read-only access",
      "text": "read acquires interruptibly and returns a thread-owned ReadLease. Two real workers hold leases until a common latch releases them; both must signal entry before release. An actual write tryLock fails during that interval. This proves overlapping read ownership, not simultaneous CPU execution or faster reads. A snapshot still needs safe publication if transferred to another thread. ReentrantReadWriteLock synchronization provides protected-state visibility across successful access modes."
    },
    {
      "title": "Writers exclude readers and other writers",
      "text": "write installs validated data and returns a WriteLease retaining the exclusive lock. While the coordinator holds it, another owned worker attempts trySnapshot and tryReplace; both fail before that worker is joined and the lease closes. All data replacements in this example use exclusive write mode. Read and write tryLock calls are immediate observations rather than reservations or maximum-wait guarantees. Holding a lock does not protect unrelated mutable objects outside the invariant."
    },
    {
      "title": "Refuse upgrade before it can self-block",
      "text": "A thread holding only read cannot safely wait for write, because its own read hold prevents exclusive access. replace, write and replaceAndDowngrade explicitly reject that situation. tryReplace is nonblocking and returns false for a read-only owner. A caller already holding write may reenter write even if it also holds read. Each method releases only the holds it acquired: a preexisting WriteLease keeps write mode held, so nested replaceAndDowngrade is not a net downgrade until that outer write lease closes. A real read-then-update workflow must release read, acquire write and recheck the predicate because another writer can intervene in the gap. replaceAndDowngrade starts with write, acquires read and then releases write, retaining uninterrupted protection through the returned read lease."
    },
    {
      "title": "Lease lifetime is ownership",
      "text": "Only the acquiring thread may use or close its lease. Foreign close throws without unlocking; owner close is idempotent and read access after close rejects. try-with-resources supplies finally release. Acquiring blocking locks is interruptible: interruption before acquisition preserves state, but cancellation after accepted mutation is not rollback. Forgotten or excessively long leases can postpone writers indefinitely. The demo releases all coordination latches, interrupts and joins owned threads even on failure."
    },
    {
      "title": "Fair mode is not scheduler fairness",
      "text": "The fair lock requests an admission policy intended to limit barging under contention. It cannot schedule a thread, guarantee real-time deadlines or promise starvation freedom. Immediate tryLock may barge even in fair mode. Nonfair mode can indefinitely postpone some contenders. This lesson uses bounded predicate/latch handshakes rather than a throughput benchmark and never demonstrates an unsafe upgrade by leaving a thread blocked forever."
    },
    {
      "title": "Audit the actual mode boundaries",
      "text": "E14 StripedHashMap uses exclusive ReentrantLock segments for reads and writes, so it is a contrast rather than a Reader–Writer implementation. E10 KvStoreRepository has a lifecycle read/write gate, but ordinary per-key writes also take shared lifecycle admission while per-key locks protect mutation; reset/replay/snapshot operations take exclusive admission. That is not the textbook rule that every data write uses write mode. SnapshotStore is the dedicated example, without relabeling either production module."
    }
  ],
  "quiz": {
    "prompt": "A thread owns only a read lease and wants to replace the map, then read the replacement. Which procedure follows this contract?",
    "options": [
      {
        "id": "release",
        "text": "Close read, acquire write, recheck needed state, then optionally downgrade.",
        "correct": true,
        "feedback": "Correct. Release-before-write avoids self-blocking; recheck after the gap. Downgrade takes read before releasing write."
      },
      {
        "id": "upgrade",
        "text": "Keep read and block in replace; fair mode guarantees upgrade.",
        "feedback": "Fairness cannot enable upgrade. This API rejects that call before waiting on its own read hold."
      },
      {
        "id": "mutate",
        "text": "Mutate the snapshot under shared read access.",
        "feedback": "The snapshot is immutable. Store mutation requires exclusive write access."
      },
      {
        "id": "gap",
        "text": "Release write, then acquire read; no writer can intervene.",
        "feedback": "That creates an unprotected gap. The actual downgrade acquires read before releasing write."
      }
    ]
  },
  "exercise": "Implement an independent Java17 price-book store with immutable itemId-to-cents snapshots and revision numbers. Publish whole lists exclusively and let two readers hold consistent same-revision snapshots concurrently. Retain a detached quote across replacements. Add compareAndReplace(expectedRevision, nextPrices) that rechecks revision under write and rejects stale edits without mutation. Demonstrate safe downgrade, interrupted acquisition and explicit unsafe-upgrade refusal without a leaked blocked thread.",
  "rubric": [
    "Execute a local-map baseline and define the whole revision/prices invariant; validate/copy before mutation and check overflow.",
    "Hold two readers concurrently and prove an actual writer attempt fails; hold write and independently prove read/write attempts fail.",
    "Assert stale-edit rejection with preserved state, detached immutable quotes and isolation from later caller-input edits.",
    "Acquire read before releasing write when downgrading. Check owner-only close, idempotent owner close and rejected use after close.",
    "Interrupt an actual queued acquirer, assert unchanged state and join it; discuss long-read starvation, fair admission and immediate tryLock limits."
  ],
  "pitfalls": [
    "Never wait to upgrade while retaining read, or assume a mode named read permits data mutation.",
    "Fair admission is neither scheduler fairness nor a deadline; immediate tryLock can barge.",
    "Overlapping readers demonstrate shared admission, not CPU parallelism or speedup.",
    "Immutable snapshots can outlive a lease; the lease is still thread-owned.",
    "Reentrant write owners may acquire read and write again. A nested downgrade releases only its own write hold; an outer WriteLease still excludes other readers."
  ],
  "module": {
    "path": "/concurrent-hashmap",
    "title": "Compare exclusive segments with shared reads",
    "text": "E14 is an exclusive-lock contrast: StripedHashMap reads and writes acquire the same ReentrantLock for a selected segment. This is not a positive Reader–Writer implementation. E10 KvStoreRepository has a lifecycle ReentrantReadWriteLock, but per-key writes also share admission while key locks protect their updates; reset, replay and snapshots use exclusive admission. Inspect those operation boundaries before assigning textbook read-only/write-exclusive roles. SnapshotStore is the dedicated all-data-writes-exclusive teaching example; no production module is reclassified or changed.",
    "sources": [
      "backend/src/main/java/com/lld/concurrency/concurrenthashmap/model/StripedHashMap.java",
      "backend/src/main/java/com/lld/kvstore/repository/KvStoreRepository.java"
    ]
  },
  "summaryPoints": [
    "Read sharing requires truly read-only participation in the protected invariant.",
    "Avoid unsafe upgrade; acquire read before releasing write for downgrade.",
    "Fairness, snapshot isolation, CPU execution and cancellation are separate contracts."
  ],
  "references": [
    {
      "title": "Java17 ReentrantReadWriteLock: fairness and downgrade",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReentrantReadWriteLock.html"
    },
    {
      "title": "Java17 ReadWriteLock: access modes and visibility",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReadWriteLock.html"
    }
  ],
  "id": "reader-writer",
  "classModel": classModel,
  "visual": {
    "title": "Reader writer protocol observations",
    "summary": "Recorded Java17 results from controlled interleavings; step selection does not execute Java or schedule workers.",
    "snapshots": snapshots
  },
  "code": [
    {
      "filename": "readerwriter/SnapshotStore.java",
      "source": source0
    },
    {
      "filename": "readerwriter/ReaderWriterExperiment.java",
      "source": source1
    },
    {
      "filename": "readerwriter/ReaderWriterDemo.java",
      "source": source2
    }
  ],
  "output": output,
  "run": "javac --release 17 -d out readerwriter/SnapshotStore.java readerwriter/ReaderWriterExperiment.java readerwriter/ReaderWriterDemo.java\njava -cp out com.lld.learning.examples.readerwriter.ReaderWriterDemo"
};
