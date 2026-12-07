package com.lld.learning.examples.livelock;

public record LivelockResult(int serialCompletions, int rounds, int attempts,
                             int releasesWithoutWork, int progressBeforePriority,
                             int priorityCompletions, boolean allStopped) { }
