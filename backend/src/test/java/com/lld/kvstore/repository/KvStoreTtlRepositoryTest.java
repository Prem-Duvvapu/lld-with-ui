package com.lld.kvstore.repository;

import com.lld.kvstore.MutableClock;
import com.lld.kvstore.exception.InvalidKvRequestException;
import com.lld.kvstore.exception.KeyNotFoundException;
import com.lld.kvstore.model.KvEntry;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.junit.jupiter.api.Assertions.*;

class KvStoreTtlRepositoryTest {
    @ParameterizedTest
    @ValueSource(longs = {10_999, 11_000, 11_001})
    void getPeekAndAtomicCasAgreeAtTheInclusiveExpiryBoundary(long observedTime) {
        var clock = new MutableClock(10_000);
        var repository = new KvStoreRepository(clock);
        var seed = repository.set("key", "seed", 1000L);
        assertEquals(new KvEntry("seed", 1, 11_000L), seed);
        var before = repository.snapshot();
        clock.set(observedTime);

        if (observedTime < 11_000) {
            assertEquals(seed, repository.get("key"));
            assertEquals(seed, repository.peek("key").orElseThrow());
            assertEquals(new KvEntry("updated", 2, 11_000L), repository.cas("key", 1, "updated"));
            assertEquals(2, repository.snapshot().commands().size());
        } else {
            assertThrows(KeyNotFoundException.class, () -> repository.get("key"));
            assertTrue(repository.peek("key").isEmpty());
            assertThrows(KeyNotFoundException.class, () -> repository.cas("key", 1, "rejected"));
            assertEquals(before, repository.snapshot(), "expired read/CAS must retain mapping, version and WAL");
        }
    }

    @Test
    void forwardThenBackwardWallClockRetainsOriginalExpiryThroughReadsCasAndReplay() {
        var clock = new MutableClock(10_000);
        var repository = new KvStoreRepository(clock);
        var seed = repository.set("key", "seed", 1000L);
        var before = repository.snapshot();
        clock.set(100_000);
        assertThrows(KeyNotFoundException.class, () -> repository.get("key"));
        assertTrue(repository.peek("key").isEmpty());
        assertThrows(KeyNotFoundException.class, () -> repository.cas("key", 999, "rejected"));
        repository.replayFromWal();
        assertEquals(before, repository.snapshot(), "replay must not refresh expiry or discard retained data");
        assertTrue(repository.peek("key").isEmpty());

        clock.set(9_000);
        assertEquals(seed, repository.get("key"), "absolute expiry is re-evaluated; an old miss is not eviction");
        assertEquals(seed, repository.peek("key").orElseThrow());
        var updated = repository.cas("key", 1, "updated");
        assertEquals(new KvEntry("updated", 2, 11_000L), updated);
        var afterCas = repository.snapshot();
        repository.replayFromWal();
        assertEquals(afterCas, repository.snapshot());
        clock.set(11_000);
        assertThrows(KeyNotFoundException.class, () -> repository.get("key"));
        assertTrue(repository.peek("key").isEmpty());
        assertEquals(afterCas, repository.snapshot());
        // Replacing a retained expired mapping is still a new version, with a new absolute expiry.
        assertEquals(new KvEntry("replacement", 3, 11_001L), repository.set("key", "replacement", 1L));
        repository.delete("key");
        assertTrue(repository.snapshot().entries().isEmpty());
        assertEquals(4, repository.snapshot().commands().size());
    }

    @Test
    void checkedExpiryAdditionAcceptsExactLimitAndRejectsOverflowWithoutMutation() {
        var clock = new MutableClock(Long.MAX_VALUE - 1000);
        var repository = new KvStoreRepository(clock);
        var seed = repository.set("key", "last representable expiry", 1000L);
        assertEquals(Long.MAX_VALUE, seed.getExpiresAtEpoch());
        var before = repository.snapshot();
        assertThrows(InvalidKvRequestException.class, () -> repository.set("key", "overflow", 1001L));
        assertThrows(InvalidKvRequestException.class, () -> repository.set("new", "overflow", 1001L));
        assertEquals(before, repository.snapshot(), "overflow cannot increment version, insert a key or append WAL");
        clock.set(Long.MAX_VALUE - 1);
        assertEquals(seed, repository.get("key"));
        clock.set(Long.MAX_VALUE);
        assertThrows(KeyNotFoundException.class, () -> repository.get("key"));
        assertTrue(repository.peek("key").isEmpty());
        assertThrows(KeyNotFoundException.class, () -> repository.cas("key", 1, "rejected"));
        assertEquals(before, repository.snapshot());
        assertNull(repository.set("permanent", "no expiry arithmetic", null).getExpiresAtEpoch());
        assertEquals("no expiry arithmetic", repository.get("permanent").getValue());
    }

    @ParameterizedTest
    @ValueSource(longs = {0, -1, Long.MIN_VALUE})
    void nonpositiveTtlCannotChangeAnExistingOrAbsentMapping(long invalidTtl) {
        var repository = new KvStoreRepository(new MutableClock(10_000));
        repository.set("key", "keep", null);
        var before = repository.snapshot();
        assertThrows(InvalidKvRequestException.class, () -> repository.set("key", "rejected", invalidTtl));
        assertThrows(InvalidKvRequestException.class, () -> repository.set("new", "rejected", invalidTtl));
        assertEquals(before, repository.snapshot());
    }
}
