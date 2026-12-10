package com.lld.uber.service;

import jakarta.annotation.PreDestroy;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Set;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Supplier;

/** Best-effort Observer notifications. REST snapshots, not this stream, own ride state. */
@Component
public class DriverRideNotifications implements AutoCloseable {
    private final Set<Subscription> subscriptions = ConcurrentHashMap.newKeySet();
    private final ExecutorService delivery;
    private final Supplier<SseEmitter> emitters;

    public DriverRideNotifications() {
        this(new ThreadPoolExecutor(2, 2, 0, TimeUnit.SECONDS,
                new ArrayBlockingQueue<>(64), runnable -> new Thread(runnable, "uber-driver-events")),
                () -> new SseEmitter(30_000L));
    }

    DriverRideNotifications(ExecutorService delivery, Supplier<SseEmitter> emitters) {
        this.delivery = delivery;
        this.emitters = emitters;
    }

    public SseEmitter subscribe(String driverId) {
        var subscription = new Subscription(driverId, emitters.get());
        subscription.emitter.onCompletion(subscription::remove);
        subscription.emitter.onTimeout(subscription::close);
        subscription.emitter.onError(error -> subscription.remove());
        subscriptions.add(subscription);
        // Also flushes response headers. Each reconnect obtains an authoritative REST snapshot.
        subscription.signal();
        return subscription.emitter;
    }

    public void requestsChanged() {
        subscriptions.forEach(Subscription::signal);
    }

    public void requestsChanged(Set<String> driverIds) {
        subscriptions.stream().filter(s -> driverIds.contains(s.driverId)).forEach(Subscription::signal);
    }

    @PreDestroy
    @Override public void close() {
        subscriptions.forEach(Subscription::close);
        delivery.shutdownNow();
    }

    private final class Subscription {
        private final String driverId;
        private final SseEmitter emitter;
        private final AtomicBoolean queued = new AtomicBoolean();
        private final AtomicBoolean closed = new AtomicBoolean();
        private Subscription(String driverId, SseEmitter emitter) {
            this.driverId = driverId;
            this.emitter = emitter;
        }
        private void signal() {
            if (closed.get() || !queued.compareAndSet(false, true)) return;
            try {
                delivery.execute(() -> {
                    // Clear BEFORE sending: a concurrent change may enqueue one more refresh.
                    queued.set(false);
                    if (closed.get()) return;
                    try {
                        emitter.send(SseEmitter.event().name("requests-changed").data("refresh"));
                    } catch (IOException | IllegalStateException error) {
                        // A failed browser must never turn a saved ride into a failed REST request.
                        close();
                    }
                });
            } catch (RejectedExecutionException error) {
                // Bound queued work. A disconnected/slow consumer reconciles after reconnecting.
                close();
            }
        }
        private void remove() {
            closed.set(true);
            subscriptions.remove(this);
        }
        private void close() {
            remove();
            emitter.complete();
        }
    }
}
