package com.lld.learning.examples.deadlock;

/** Immutable observations, read only after coordination or worker termination. */
public record DeadlockResult(int serialCompletions, boolean cycleObserved, int beforeRecovery,
                             int cancelled, int recoveredCompletions, int orderedCompletions,
                             boolean allStopped) { }
