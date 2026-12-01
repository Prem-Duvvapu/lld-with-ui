package com.lld.kvstore;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicLong;

/** Test wall clock; moving it never waits for or changes the host clock. */
public final class MutableClock extends Clock {
    private final AtomicLong epochMillis;
    private final ZoneId zone;

    public MutableClock(long epochMillis) { this(new AtomicLong(epochMillis), ZoneOffset.UTC); }

    private MutableClock(AtomicLong epochMillis, ZoneId zone) {
        this.epochMillis = epochMillis;
        this.zone = zone;
    }

    public void set(long millis) { epochMillis.set(millis); }
    public void advance(long millis) { epochMillis.updateAndGet(now -> Math.addExact(now, millis)); }
    @Override public long millis() { return epochMillis.get(); }
    @Override public Instant instant() { return Instant.ofEpochMilli(millis()); }
    @Override public ZoneId getZone() { return zone; }
    @Override public Clock withZone(ZoneId zone) { return new MutableClock(epochMillis, zone); }
}
