package com.lld.threadpool;

import com.lld.config.GlobalExceptionHandler;
import com.lld.threadpool.controller.ThreadPoolController;
import com.lld.threadpool.model.CustomThreadPool;
import com.lld.threadpool.repository.ThreadPoolRepository;
import com.lld.threadpool.service.ThreadPoolService;
import com.lld.threadpool.strategy.AbortPolicy;
import com.lld.threadpool.strategy.RejectionPolicyFactory;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.http.MediaType;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

class ThreadPoolRequestValidationTest {
    @ParameterizedTest @ValueSource(strings = {"{}", "null", "{\"corePoolSize\":null,\"maxPoolSize\":2}", "{\"corePoolSize\":\"1\",\"maxPoolSize\":2}", "{\"corePoolSize\":0.5,\"maxPoolSize\":2}", "{\"corePoolSize\":4294967296,\"maxPoolSize\":2}"})
    void invalidResizeDoesNotBecome500OrTruncate(String body) throws Exception { reject("resize", body); }
    @ParameterizedTest @ValueSource(strings = {"null", "{\"taskName\":null}", "{\"taskName\":{}}", "{\"taskName\":\" \"}", "{\"durationMillis\":\"1\"}", "{\"durationMillis\":0.5}", "{\"durationMillis\":null}", "{\"durationMillis\":-1}", "{\"durationMillis\":9223372036854775808}"})
    void invalidTaskDoesNotStartWorkOrLeakA500(String body) throws Exception { reject("submit", body); }
    private void reject(String endpoint, String body) throws Exception {
        ThreadPoolRepository repository = new ThreadPoolRepository();
        CustomThreadPool pool = new CustomThreadPool("validation", 0, 1, 1, 1000, AbortPolicy.INSTANCE);
        repository.register(pool);
        ThreadPoolService service = new ThreadPoolService(repository, new RejectionPolicyFactory());
        try {
            var mvc = MockMvcBuilders.standaloneSetup(new ThreadPoolController(service)).setControllerAdvice(new GlobalExceptionHandler()).build();
            mvc.perform(post("/api/threadpool/validation/" + endpoint).contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isBadRequest()).andExpect(jsonPath("$.error").isNotEmpty()).andExpect(jsonPath("$.status").value(400));
            assertEquals(0, pool.getSubmittedCount()); assertEquals(0, pool.getCurrentWorkerCount());
            assertEquals(0, pool.getCorePoolSize()); assertEquals(1, pool.getMaxPoolSize());
        } finally { pool.shutdownNow(); assertTrue(pool.awaitTermination(3000)); service.stopSimulation(); }
    }
}
