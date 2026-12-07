import classModel from '../class-models/livelock';
import source0 from '../examples/livelock/LivelockDemo.java?raw';
import source1 from '../examples/livelock/LivelockResult.java?raw';
import source2 from '../examples/livelock/PoliteActors.java?raw';
import source3 from '../examples/livelock/RunSupport.java?raw';
import output from '../examples/livelock-output.txt?raw';
import snapshots from '../examples/livelock-snapshots.json';

export default {
  "summary": "Measure real repeated attempts that release resources but complete no work, then break symmetry with an explicit priority policy in a finite experiment.",
  "prerequisites": "Deadlock: identify circular waits and understand interruptible locks, resource release and bounded worker cleanup.",
  "objectives": [
    "Use completed work as the progress measure, distinguishing active retry from permanent blocking.",
    "Explain the deliberately controlled retry schedule and why finite observations do not prove infinite natural livelock.",
    "Compare priority, bounded retries and backoff without promising starvation freedom."
  ],
  "problem": "Two polite actors each release their first resource whenever the second is unavailable. This removes permanent hold-and-wait, but both can repeatedly make the same concession and never perform the useful operation. Can retry counters rise while the completed-work counter stays at zero, and what concrete policy lets both finish?",
  "explanation": [
    {
      "title": "Compare with ordinary serial work",
      "text": "PoliteActors first acquires A then B twice serially, recording two completions. The actual two-worker experiment instead takes opposite first locks and uses immediate tryLock on the peer lock. A failed attempt gives up its own resource; there is no permanent two-lock wait cycle. The useful progress measure is completed critical work, not attempts, releases, elapsed time or thread activity."
    },
    {
      "title": "Construct a finite no-progress schedule",
      "text": "For each of four rounds a barrier confirms both first locks are held, then each actor tries the peer-owned lock. A second barrier holds both first locks until both attempts have failed. Both release, and a third barrier ensures both releases precede the next round. These are real threads and real failed tryLock calls under deliberately imposed scheduling constraints. The barriers themselves block briefly as test coordination; they are not the claimed livelock. The repeated active acquisition/release policy is the no-progress behavior being isolated."
    },
    {
      "title": "Observe the boundary rather than guess",
      "text": "After both polite loops finish, a latch lets the leader record the actual completed-work count before priority work starts. Four rounds produce eight attempts, eight releases without useful work and zero progress. A finite trace demonstrates this repeated bad pattern, not that an unconstrained JVM would repeat it forever. No CPU utilization, simultaneous core execution, or speedup is inferred."
    },
    {
      "title": "Break symmetry explicitly",
      "text": "In the second phase the leader acquires A then B and performs one operation; its completion latch then admits the follower, which performs the other operation. This explicit asymmetric policy produces two completions without lucky scheduling. It is a deliberately small one-shot policy, not a reusable fair queue. General workloads need defined priority rotation, queueing, ownership transfer or admission rules so a permanent favorite cannot starve others."
    },
    {
      "title": "Separate deadlock, livelock and starvation",
      "text": "Deadlock is a closed blocking dependency. Livelock repeatedly responds to interference while useful work does not advance. Ordinary contention may include retries yet still complete work. Starvation can leave one actor without progress while others finish. A CAS failure or retry count alone proves none of these. Randomized/exponential backoff may reduce collisions but alone gives no deterministic per-caller progress guarantee. Bounded retries make failure explicit; they do not manufacture success."
    },
    {
      "title": "Make memory and lifecycle explicit",
      "text": "Locks provide exclusion and unlock/acquire synchronization; barriers and latches publish phase results, AtomicInteger makes shared counts atomic, and joins precede final result reads. Replacing these controls with volatile flags would not make the whole retry protocol atomic. The CLI accepts no scheduler input: run(1..20) bounds round count, waits have safety deadlines, and finally interrupts/joins both owned non-daemon threads. Interruption may cancel an experiment; browser step selection only replays recorded results."
    }
  ],
  "quiz": {
    "prompt": "The retry phase records eight attempts and eight releases, but zero completed operations. Which conclusion is justified?",
    "options": [
      {
        "id": "finite",
        "text": "The controlled finite retry schedule made no useful progress; it does not prove every natural run is infinite",
        "feedback": "Correct. Progress is measured by completions, and the barriers deliberately select the repeated collision schedule.",
        "correct": true
      },
      {
        "id": "done",
        "text": "Eight releases mean eight successful operations",
        "feedback": "Releasing a first lock after failing the second is cleanup, not completion of the protected operation."
      },
      {
        "id": "dead",
        "text": "The two actors remained permanently deadlocked on their second locks",
        "feedback": "The peer acquisition is immediate tryLock and both first locks are released each round; the barriers are bounded harness coordination."
      },
      {
        "id": "free",
        "text": "All CAS retry loops are therefore livelocked",
        "feedback": "This experiment uses a specific repeated two-lock concession policy. A failed CAS may coexist with progress by another caller."
      }
    ]
  },
  "exercise": "Design a finite two-robot doorway simulation with one shared reservation token. Each robot needs to cross twice. Record a controlled symmetric offer-and-withdraw phase with no crossings, then implement alternating token ownership rather than a permanent preferred robot. Use Java coordination primitives to make the bad phase reproducible, bound every wait and retry, and interrupt one robot to show the other can be cancelled and joined safely. No real robot or application endpoint is involved.",
  "rubric": [
    "Define crossings as useful progress and distinguish retries or offers from completed crossings; record a finite reproducible bad phase.",
    "Use actual owned threads and synchronized phase state; explain which ordering is imposed by the harness and which policy is under study.",
    "For the repaired phase assert four total crossings, exactly two per robot and no simultaneous token ownership; do not infer CPU parallelism.",
    "Test cancellation/failed admission with explicit resource release, bounded joins and zero surviving workers; never rely on daemon threads.",
    "Compare fixed priority, alternating ownership, bounded retry and randomized backoff. Explain why a finite success trace alone does not prove scheduler fairness."
  ],
  "pitfalls": [
    "The experiment’s barrier waits coordinate the schedule; its repeated try-and-release behavior illustrates no progress.",
    "High activity or a failed CAS is not sufficient evidence of livelock.",
    "Fixed priority can starve a participant in a repeated workload even though this one-shot repair finishes both.",
    "Thread.yield and arbitrary sleeps are hints or delays, not correctness proofs."
  ],
  "module": {
    "path": "/learning-path",
    "title": "Inspect progress policies in system practice",
    "text": "E23 identified no verified production livelock teaching experiment. This lesson’s evidence is the standalone PoliteActors experiment, finite scalar results and independent client checks. Inspect a candidate retrying workflow by its useful progress measure, admission policy, cancellation and ownership before diagnosing livelock; shopping-cart CAS retries alone are not a positive livelock mapping. No production algorithm is changed to manufacture one.",
    "sources": [
      "frontend/src/learning/examples/livelock/PoliteActors.java",
      "frontend/src/learning/examples/livelock/LivelockResult.java",
      "backend/src/test/java/com/lld/learning/LivelockLessonExampleTest.java"
    ]
  },
  "summaryPoints": [
    "Activity is distinct from useful progress; make the measure observable.",
    "A controlled finite schedule isolates repeated concessions without predicting an infinite natural schedule.",
    "Break symmetry with a documented admission policy and own cancellation, fairness and worker cleanup."
  ],
  "references": [
    {
      "title": "Oracle concurrency tutorial: starvation and livelock (JDK 8-era discussion)",
      "url": "https://docs.oracle.com/javase/tutorial/essential/concurrency/starvelive.html"
    },
    {
      "title": "Java 17 ReentrantLock: interruption, fairness and timed acquisition",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html"
    },
    {
      "title": "Java 17 Lock: memory synchronization and ownership",
      "url": "https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/locks/Lock.html"
    }
  ],
  "id": "livelock",
  classModel,
  visual: { title: "Recorded livelock observations", summary: 'Recorded Java results; the browser does not execute Java or schedule workers.', snapshots },
  code: [{ filename: "livelock/LivelockDemo.java", source: source0 }, { filename: "livelock/LivelockResult.java", source: source1 }, { filename: "livelock/PoliteActors.java", source: source2 }, { filename: "livelock/RunSupport.java", source: source3 }],
  output,
  run: "javac --release 17 -d out livelock/LivelockDemo.java livelock/LivelockResult.java livelock/PoliteActors.java livelock/RunSupport.java\njava -cp out com.lld.learning.examples.livelock.LivelockDemo"
};
