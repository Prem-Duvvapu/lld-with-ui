package com.lld.threadpool;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.config.GlobalExceptionHandler;
import com.lld.threadpool.config.ThreadPoolInitializer;
import com.lld.threadpool.controller.ThreadPoolController;
import com.lld.threadpool.model.CustomThreadPool;
import com.lld.threadpool.model.PoolStats;
import com.lld.threadpool.model.SimEvent;
import com.lld.threadpool.model.Worker;
import com.lld.threadpool.repository.ThreadPoolRepository;
import com.lld.threadpool.service.ThreadPoolService;
import com.lld.threadpool.strategy.RejectionPolicyFactory;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.http.MediaType;
import java.lang.reflect.Field;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class ThreadPoolUxContractTest {
    @Test void recordRealMvcFixturesAndReleaseAllOwnedGates() throws Exception {
        ThreadPoolRepository repository = new ThreadPoolRepository();
        RejectionPolicyFactory factory = new RejectionPolicyFactory();
        new ThreadPoolInitializer(repository, factory).init();
        ThreadPoolService service = new ThreadPoolService(repository, factory);
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new ThreadPoolController(service))
                .setControllerAdvice(new GlobalExceptionHandler()).build();
        ObjectMapper json = new ObjectMapper().findAndRegisterModules();
        Map<String, Object> recording = new LinkedHashMap<>();
        Set<Thread> owned = new HashSet<>();
        try {
            recording.put("pools", json.readTree(mvc.perform(get("/api/threadpool/pools")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()));
            recording.put("submitted", json.readTree(mvc.perform(post("/api/threadpool/web-server-pool/submit").contentType(MediaType.APPLICATION_JSON).content("{\"taskName\":\"fixture-task\",\"durationMillis\":0}")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()));
            for (String id : repository.listPoolIds()) owned.addAll(threads(repository.find(id)));
            recording.put("resized", json.readTree(mvc.perform(post("/api/threadpool/web-server-pool/resize").contentType(MediaType.APPLICATION_JSON).content("{\"corePoolSize\":0,\"maxPoolSize\":2}")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()));
            recording.put("invalidSize", json.readTree(mvc.perform(post("/api/threadpool/web-server-pool/resize").contentType(MediaType.APPLICATION_JSON).content("{\"corePoolSize\":3,\"maxPoolSize\":1}")).andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("InvalidPoolConfigException")).andReturn().getResponse().getContentAsString()));
            recording.put("missing", json.readTree(mvc.perform(get("/api/threadpool/missing/stats")).andExpect(status().isNotFound()).andReturn().getResponse().getContentAsString()));
            recording.put("shutdown", json.readTree(mvc.perform(post("/api/threadpool/web-server-pool/shutdown")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()));
            recording.put("afterShutdown", json.readTree(mvc.perform(post("/api/threadpool/web-server-pool/submit").contentType(MediaType.APPLICATION_JSON).content("{\"taskName\":\"late\",\"durationMillis\":0}")).andExpect(status().isBadRequest()).andReturn().getResponse().getContentAsString()));
            recording.put("reset", json.valueToTree(service.simReset()));
            List<Object> trace = new ArrayList<>();
            for (int step = 2; step <= 6; step++) trace.add(json.valueToTree(service.simSubmit(step)));
            owned.addAll(threads(simPool(service)));
            recording.put("submissions", trace);
            recording.put("release", json.valueToTree(service.simReleaseOldest(7)));
            recording.put("simShutdown", json.valueToTree(service.simShutdown(8)));
            List<Object> releases = new ArrayList<>();
            for (int i = 0; i < 3; i++) releases.add(json.valueToTree(service.simReleaseOldest(10)));
            assertTrue(simPool(service).awaitTermination(3000));
            recording.put("remainingReleases", releases);
            recording.put("terminated", json.valueToTree(service.getSimSnapshot()));
            assertTrue(((PoolStats) service.getSimSnapshot().get("stats")).terminated());
            String fixture = System.getProperty("threadpool.fixture");
            if (fixture != null) Files.writeString(Path.of(fixture), json.writerWithDefaultPrettyPrinter().writeValueAsString(recording));
        } finally {
            service.stopSimulation();
            for (String id : repository.listPoolIds()) repository.find(id).shutdownNow();
            for (Thread thread : owned) { thread.join(3000); assertFalse(thread.isAlive(), "owned fixture worker leaked"); }
        }
    }
    @Test void snapshotsAndEventDetailsAreDetachedAcrossReset() throws Exception {
        ThreadPoolService service = new ThreadPoolService(new ThreadPoolRepository(), new RejectionPolicyFactory());
        try {
            service.simReset();
            List<SimEvent> first = service.simGetEvents();
            first.get(0).setTitle("changed"); first.get(0).getDetails().put("corePoolSize", 99);
            assertEquals("Pool Cold Start", service.simGetEvents().get(0).getTitle());
            assertEquals(2, service.simGetEvents().get(0).getDetails().get("corePoolSize"));
            for (int i = 0; i < 4; i++) {
                CustomThreadPool old = simPool(service);
                service.simSubmit(2);
                List<Thread> threads = threads(old);
                service.simReset(); assertTrue(old.isTerminated());
                for (Thread thread : threads) { thread.join(3000); assertFalse(thread.isAlive()); }
            }
        } finally { service.stopSimulation(); }
    }
    @Test void interruptedResetPreservesPoolHandlesAndRestoresInterruptForExplicitRetry() throws Exception {
        ThreadPoolService service = new ThreadPoolService(new ThreadPoolRepository(), new RejectionPolicyFactory());
        CustomThreadPool old = simPool(service);
        List<Thread> owned = List.of();
        try {
            service.simSubmit(2); owned = threads(old);
            Thread.currentThread().interrupt();
            assertThrows(com.lld.threadpool.exception.SimulationCleanupException.class, service::simReset);
            assertTrue(Thread.currentThread().isInterrupted());
            assertSame(old, simPool(service));
            Thread.interrupted();
            service.simReset(); assertNotSame(old, simPool(service));
        } finally {
            Thread.interrupted(); old.shutdownNow(); service.stopSimulation();
            for (Thread thread : owned) { thread.join(3000); assertFalse(thread.isAlive()); }
        }
    }
    private static CustomThreadPool simPool(ThreadPoolService service) throws Exception {
        Field field = ThreadPoolService.class.getDeclaredField("simPool"); field.setAccessible(true);
        return (CustomThreadPool) field.get(service);
    }
    private static List<Thread> threads(CustomThreadPool pool) throws Exception {
        Field field = CustomThreadPool.class.getDeclaredField("workers"); field.setAccessible(true);
        @SuppressWarnings("unchecked") Set<Worker> workers = (Set<Worker>) field.get(pool);
        return workers.stream().map(Worker::getThread).toList();
    }
}
