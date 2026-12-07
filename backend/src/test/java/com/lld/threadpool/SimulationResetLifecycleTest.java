package com.lld.threadpool;

import com.lld.threadpool.model.CustomThreadPool;
import com.lld.threadpool.model.Worker;
import com.lld.threadpool.repository.ThreadPoolRepository;
import com.lld.threadpool.service.ThreadPoolService;
import com.lld.threadpool.strategy.RejectionPolicyFactory;
import org.junit.jupiter.api.Test;
import java.lang.reflect.Field;
import java.util.List;
import java.util.Set;
import static org.junit.jupiter.api.Assertions.*;

class SimulationResetLifecycleTest {
    @Test void resetStopsPriorGatedWorkersBeforeReplacingTheirHandles() throws Exception {
        ThreadPoolService service = new ThreadPoolService(new ThreadPoolRepository(), new RejectionPolicyFactory());
        CustomThreadPool old = pool(service);
        List<Thread> owned = List.of();
        try {
            service.simSubmit(2); service.simSubmit(3); service.simSubmit(4); service.simSubmit(5);
            Field field = CustomThreadPool.class.getDeclaredField("workers"); field.setAccessible(true);
            @SuppressWarnings("unchecked") Set<Worker> workers = (Set<Worker>) field.get(old);
            owned = workers.stream().map(Worker::getThread).toList();
            assertEquals(3, owned.size()); assertEquals(1, old.getQueueSize());
            service.simReset();
            assertTrue(old.isShuttingDown(), "reset must stop accepting on the previous pool");
            assertTrue(old.isTerminated(), "reset must finish owned task cleanup before replacing handles");
            assertEquals(1, old.getRejectedCount(), "queued never-started task explicitly discarded");
            assertNotSame(old, pool(service));
            for (Thread thread : owned) { thread.join(3000); assertFalse(thread.isAlive()); }
            assertEquals(0, pool(service).getSubmittedCount());
        } finally {
            old.shutdownNow(); pool(service).shutdownNow();
            for (Thread thread : owned) { thread.join(3000); assertFalse(thread.isAlive(), "owned thread leaked"); }
        }
    }
    private static CustomThreadPool pool(ThreadPoolService service) throws Exception {
        Field field = ThreadPoolService.class.getDeclaredField("simPool"); field.setAccessible(true);
        return (CustomThreadPool) field.get(service);
    }
}
