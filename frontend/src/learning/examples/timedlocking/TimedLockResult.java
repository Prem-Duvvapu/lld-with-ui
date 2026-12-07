package com.lld.learning.examples.timedlocking;

public record TimedLockResult(boolean immediateWhileHeld, boolean timedWhileHeld,
                              int editsWhileHeld, boolean interrupted, boolean interruptClearedOnCatch,
                              boolean afterRelease, int finalEdits, boolean allStopped) { }
