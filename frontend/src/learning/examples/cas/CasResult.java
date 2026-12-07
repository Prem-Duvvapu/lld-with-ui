package com.lld.learning.examples.cas;

public record CasResult(int serialExpectedValue, int volatileValue, int taken, int refused, int remaining,
                        boolean equalReferenceAccepted, boolean abaAccepted, boolean staleVersionRejected,
                        long revision, boolean allStopped) { }
