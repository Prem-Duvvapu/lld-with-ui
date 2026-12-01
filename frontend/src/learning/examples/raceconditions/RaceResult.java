package com.lld.learning.examples.raceconditions;

public record RaceResult(int sequential, int lostUpdate, int protectedCount,
                         int winners, int finalCount, boolean cleanedUp) {}
