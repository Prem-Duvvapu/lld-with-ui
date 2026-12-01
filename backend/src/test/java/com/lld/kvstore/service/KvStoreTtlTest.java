package com.lld.kvstore.service;

import com.lld.kvstore.MutableClock;
import com.lld.kvstore.exception.InvalidKvRequestException;
import com.lld.kvstore.model.KvEntry;
import com.lld.kvstore.model.SimEvent;
import com.lld.kvstore.repository.KvStoreRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

import java.util.List;
import java.util.Map;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

class KvStoreTtlTest {
    @Test
    void springStillConstructsTheDefaultLiveAndSandboxWithoutClockOrDelayBeans() {
        try (var context = new AnnotationConfigApplicationContext(KvStoreRepository.class, KvStoreService.class)) {
            var service = context.getBean(KvStoreService.class);
            service.set("live", "value", null);
            service.simSet("sandbox", "isolated", null);
            assertEquals("value", context.getBean(KvStoreRepository.class).get("live").getValue());
            assertTrue(context.getBean(KvStoreRepository.class).peek("sandbox").isEmpty());
        }
    }

    @ParameterizedTest
    @ValueSource(longs = {0, 999, 1000, 1100, 60_000, -5000})
    void experimentReportsObservedReadabilityEvenWhenWallClockStallsOrMovesBackward(long wallAdvance) throws Exception {
        var liveClock = new MutableClock(20_000);
        var live = new KvStoreRepository(liveClock);
        var clock = new MutableClock(10_000);
        var simulation = new KvStoreSimulation(clock, millis -> {
            assertEquals(1100, millis, "the experiment requests the real production delay");
            clock.advance(wallAdvance);
        });
        var service = new KvStoreService(live, simulation);
        var liveEntry = service.set("ttl-demo-key", "live value", 1L);
        var liveBefore = live.snapshot();

        var snapshot = service.simTtlExpiryDemo();
        boolean expired = wallAdvance >= 1000;
        assertEquals(10_000L + wallAdvance, snapshot.get("snapshotAtEpoch"));
        assertEquals(1, snapshot.get("storedEntryCount"));
        assertEquals(expired ? 0 : 1, snapshot.get("readableEntryCount"));
        assertEquals(expired ? List.of("ttl-demo-key") : List.of(), snapshot.get("expiredKeys"));
        assertEquals(new KvEntry("expires-soon", 1, 11_000L), entries(snapshot).get("ttl-demo-key"));
        assertEquals(1, snapshot.get("walSize"));
        assertEquals(List.of("SIM_RESET", "SET", expired ? "TTL_EXPIRED" : "TTL_STILL_ALIVE"), types(snapshot));
        assertEquals(3, snapshot.get("eventCount"));
        assertEquals(liveEntry, service.get("ttl-demo-key"));
        assertEquals(liveBefore, live.snapshot(), "a sandbox delay must not alter live state or WAL");
        assertEquals(expired ? "MISS" : "HIT", lastType(service.simGet("ttl-demo-key")));

        var replayed = service.simReplayDemo();
        assertEquals(entries(snapshot), entries(replayed), "replay preserves the original absolute expiry");
        assertEquals(snapshot.get("readableEntryCount"), replayed.get("readableEntryCount"));
        assertEquals(1, replayed.get("walSize"));
        service.simReset();
        assertEquals(liveBefore, live.snapshot(), "sandbox reset must not clear live mappings or WAL");
    }

    @Test
    void snapshotsUseInclusiveExpiryAndRetainedMappingsCanBecomeReadableAfterBackwardAdjustment() {
        var clock = new MutableClock(10_000);
        var service = new KvStoreService(new KvStoreRepository(), new KvStoreSimulation(clock, millis -> fail("no delay for ordinary reads")));
        var initial = service.simSet("timed", "value", 1L);
        service.simSet("permanent", "forever", null);
        clock.set(10_999);
        assertClassification(service.getSimSnapshots(), 10_999, 2, List.of());
        assertEquals("HIT", lastType(service.simGet("timed")));
        clock.set(11_000);
        assertClassification(service.getSimSnapshots(), 11_000, 1, List.of("timed"));
        assertEquals("MISS", lastType(service.simGet("timed")));
        clock.set(11_001);
        assertClassification(service.getSimSnapshots(), 11_001, 1, List.of("timed"));
        clock.set(10_999);
        assertClassification(service.getSimSnapshots(), 10_999, 2, List.of());
        assertEquals("HIT", lastType(service.simGet("timed")));
        assertEquals(entries(initial).get("timed"), entries(service.getSimSnapshots()).get("timed"));
        assertEquals(2, service.getSimSnapshots().get("walSize"), "expiry checks do not evict or append");
        assertEquals(1, initial.get("storedEntryCount"), "earlier snapshots remain detached");
    }

    @Test
    void interruptedDelayRetainsSeedWithoutClaimingExpiryAndReleasesOperationGate() throws Exception {
        var clock = new MutableClock(10_000);
        var entered = new CountDownLatch(1);
        var simulation = new KvStoreSimulation(clock, millis -> {
            entered.countDown();
            new CountDownLatch(1).await();
        });
        var live = new KvStoreRepository(clock);
        var service = new KvStoreService(live, simulation);
        var failure = new AtomicReference<Throwable>();
        var experiment = new Thread(() -> {
            try { service.simTtlExpiryDemo(); }
            catch (Throwable cause) { failure.set(cause); }
        }, "kv-ttl-interruption-test");
        var pool = Executors.newFixedThreadPool(2);
        try {
            experiment.start();
            assertTrue(entered.await(3, TimeUnit.SECONDS));
            assertEquals("live", pool.submit(() -> service.set("live", "live", null).getValue()).get(3, TimeUnit.SECONDS));
            var attempted = new CountDownLatch(1);
            var observer = pool.submit(() -> { attempted.countDown(); return service.getSimSnapshots(); });
            assertTrue(attempted.await(3, TimeUnit.SECONDS));
            assertThrows(TimeoutException.class, () -> observer.get(100, TimeUnit.MILLISECONDS), "snapshot waits for the whole experiment");
            experiment.interrupt();
            experiment.join(3000);
            assertFalse(experiment.isAlive());
            assertInstanceOf(InterruptedException.class, failure.get());
            var snapshot = observer.get(3, TimeUnit.SECONDS);
            assertEquals(List.of("SIM_RESET", "SET", "RUN_INTERRUPTED"), types(snapshot));
            assertClassification(snapshot, 10_000, 1, List.of());
            assertEquals(1, snapshot.get("walSize"));
            assertEquals(new KvEntry("expires-soon", 1, 11_000L), entries(snapshot).get("ttl-demo-key"));
            var reset = service.simReset();
            assertEquals(0, reset.get("walSize"));
            assertEquals(List.of("SIM_RESET"), types(reset));
            assertEquals("live", service.get("live").getValue());
        } finally {
            experiment.interrupt();
            experiment.join(3000);
            pool.shutdownNow();
            assertTrue(pool.awaitTermination(3, TimeUnit.SECONDS));
        }
    }

    @Test
    void expiryOverflowBeforeDelayCannotReplaceSeedOrAppendAndGateRemainsUsable() {
        var clock = new MutableClock(Long.MAX_VALUE - 999);
        var service = new KvStoreService(new KvStoreRepository(), new KvStoreSimulation(clock, millis -> fail("rejected TTL cannot reach delay")));
        var seed = service.simSet("ttl-demo-key", "keep", null);
        assertThrows(InvalidKvRequestException.class, service::simTtlExpiryDemo);
        assertEquals(seed, service.getSimSnapshots(), "checked addition must reject before map/WAL/event mutation");
        assertEquals(0, service.simReset().get("storedEntryCount"));
    }

    private static void assertClassification(Map<String, Object> snapshot, long time, int readable, List<String> expired) {
        assertEquals(time, snapshot.get("snapshotAtEpoch"));
        assertEquals(readable, snapshot.get("readableEntryCount"));
        assertEquals(expired, snapshot.get("expiredKeys"));
        assertEquals(readable + expired.size(), snapshot.get("storedEntryCount"));
    }

    @SuppressWarnings("unchecked")
    private static Map<String, KvEntry> entries(Map<String, Object> snapshot) { return (Map<String, KvEntry>) snapshot.get("entries"); }
    @SuppressWarnings("unchecked")
    private static List<String> types(Map<String, Object> snapshot) { return ((List<SimEvent>) snapshot.get("events")).stream().map(SimEvent::getType).toList(); }
    private static String lastType(Map<String, Object> snapshot) { var types = types(snapshot); return types.get(types.size() - 1); }
}
