package com.lld.threadpool.controller;

import com.lld.threadpool.model.PoolStats;
import com.lld.threadpool.model.SimEvent;
import com.lld.threadpool.model.SubmitResult;
import com.lld.threadpool.service.ThreadPoolService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Translates HTTP only — every call delegates straight to {@link ThreadPoolService}. */
@RestController
@RequestMapping("/api/threadpool")
@CrossOrigin(origins = "*")
public class ThreadPoolController {

    private final ThreadPoolService service;

    public ThreadPoolController(ThreadPoolService service) {
        this.service = service;
    }

    // =========================================================================
    // PRODUCTION REST ENDPOINTS
    // =========================================================================

    @GetMapping("/pools")
    public ResponseEntity<List<PoolStats>> listPools() {
        return ResponseEntity.ok(service.listPools());
    }

    @GetMapping("/{poolId}/stats")
    public ResponseEntity<PoolStats> getStats(@PathVariable String poolId) {
        return ResponseEntity.ok(service.getStats(poolId));
    }

    @PostMapping("/{poolId}/submit")
    public ResponseEntity<SubmitResult> submit(@PathVariable String poolId, @RequestBody Map<String, Object> body) {
        Object name = body.getOrDefault("taskName", "task");
        if (!(name instanceof String taskName) || taskName.isBlank()) {
            throw invalid("taskName must be a nonblank string");
        }
        long durationMillis = whole(body.getOrDefault("durationMillis", 500), "durationMillis", Long.MAX_VALUE);
        return ResponseEntity.ok(service.submitTask(poolId, taskName, durationMillis));
    }

    @PostMapping("/{poolId}/resize")
    public ResponseEntity<PoolStats> resize(@PathVariable String poolId, @RequestBody Map<String, Object> body) {
        int corePoolSize = (int) whole(body.get("corePoolSize"), "corePoolSize", Integer.MAX_VALUE);
        int maxPoolSize = (int) whole(body.get("maxPoolSize"), "maxPoolSize", Integer.MAX_VALUE);
        return ResponseEntity.ok(service.resizePool(poolId, corePoolSize, maxPoolSize));
    }

    @PostMapping("/{poolId}/shutdown")
    public ResponseEntity<PoolStats> shutdown(@PathVariable String poolId) {
        return ResponseEntity.ok(service.shutdownPool(poolId));
    }

    // =========================================================================
    // ISOLATED SIMULATION ENDPOINTS
    // =========================================================================

    @PostMapping("/sim/reset")
    public ResponseEntity<?> simReset() {
        return ResponseEntity.ok(service.simReset());
    }

    @PostMapping("/sim/submit")
    public ResponseEntity<?> simSubmit(@RequestBody Map<String, Object> body) {
        int step = (int) whole(body.getOrDefault("step", 2), "step", Integer.MAX_VALUE);
        return ResponseEntity.ok(service.simSubmit(step));
    }

    @PostMapping("/sim/release")
    public ResponseEntity<?> simRelease(@RequestBody Map<String, Object> body) {
        int step = (int) whole(body.getOrDefault("step", 7), "step", Integer.MAX_VALUE);
        return ResponseEntity.ok(service.simReleaseOldest(step));
    }

    @PostMapping("/sim/shutdown")
    public ResponseEntity<?> simShutdown(@RequestBody(required = false) Map<String, Object> body) {
        int step = body != null && body.containsKey("step") ? (int) whole(body.get("step"), "step", Integer.MAX_VALUE) : 8;
        return ResponseEntity.ok(service.simShutdown(step));
    }

    @GetMapping("/sim/events")
    public ResponseEntity<List<SimEvent>> simGetEvents() {
        return ResponseEntity.ok(service.simGetEvents());
    }

    @GetMapping("/sim/snapshot")
    public ResponseEntity<?> simGetSnapshot() {
        return ResponseEntity.ok(service.getSimSnapshot());
    }

    private static long whole(Object value, String name, long maximum) {
        if (!(value instanceof Byte || value instanceof Short || value instanceof Integer
                || value instanceof Long || value instanceof java.math.BigInteger)) {
            throw invalid(name + " must be a nonnegative whole JSON integer");
        }
        try {
            long parsed = value instanceof java.math.BigInteger big ? big.longValueExact() : ((Number) value).longValue();
            if (parsed < 0 || parsed > maximum) throw invalid(name + " is out of range");
            return parsed;
        } catch (ArithmeticException e) { throw invalid(name + " is out of range"); }
    }
    private static com.lld.threadpool.exception.InvalidPoolConfigException invalid(String message) {
        return new com.lld.threadpool.exception.InvalidPoolConfigException(message);
    }
}
