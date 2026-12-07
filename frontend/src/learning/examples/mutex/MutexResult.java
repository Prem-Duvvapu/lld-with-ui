package com.lld.learning.examples.mutex;

public record MutexResult(int plainAvailable, int staleAvailable, int winners, LedgerSnapshot snapshot,
                          boolean failurePreserved, boolean progressedAfterFailure, boolean nonOwnerRejected,
                          boolean waiterInterrupted, boolean waiterAcquired, boolean interruptRestored, boolean cleanedUp) {}
