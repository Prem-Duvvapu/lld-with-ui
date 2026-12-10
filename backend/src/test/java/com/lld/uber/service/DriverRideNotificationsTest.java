package com.lld.uber.service;

import com.lld.config.GlobalExceptionHandler;
import com.lld.uber.controller.UberController;
import com.lld.uber.model.*;
import com.lld.uber.payment.PaymentProcessor;
import com.lld.uber.repository.UberRepository;
import com.lld.uber.strategy.*;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import java.io.IOException;
import java.util.*;
import java.util.concurrent.*;
import java.util.function.Consumer;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class DriverRideNotificationsTest {
    private static final class ManualDelivery extends AbstractExecutorService {
        final Queue<Runnable> tasks = new ArrayDeque<>();
        boolean stopped;
        @Override public void execute(Runnable action) {
            if (stopped) throw new RejectedExecutionException();
            tasks.add(action);
        }
        void drain() { while (!tasks.isEmpty()) tasks.remove().run(); }
        @Override public void shutdown() { stopped = true; }
        @Override public List<Runnable> shutdownNow() {
            stopped = true; var pending = new ArrayList<>(tasks); tasks.clear(); return pending;
        }
        @Override public boolean isShutdown() { return stopped; }
        @Override public boolean isTerminated() { return stopped; }
        @Override public boolean awaitTermination(long time, TimeUnit unit) { return stopped; }
    }
    @Test void targetsDriversAndCoalescesRefreshes() throws Exception {
        var delivery = new ManualDelivery();
        var first = mock(SseEmitter.class); var second = mock(SseEmitter.class);
        var emitters = new ArrayDeque<>(List.of(first, second));
        try (var feed = new DriverRideNotifications(delivery, emitters::remove)) {
            feed.subscribe("D1"); feed.subscribe("D2"); delivery.drain();
            clearInvocations(first, second);
            for (int i=0; i<100; i++) feed.requestsChanged(Set.of("D1"));
            assertEquals(1, delivery.tasks.size());
            delivery.drain();
            verify(first).send(any(SseEmitter.SseEventBuilder.class));
            verify(second, never()).send(any(SseEmitter.SseEventBuilder.class));
            feed.requestsChanged(); delivery.drain();
            verify(second).send(any(SseEmitter.SseEventBuilder.class));
        }
        assertTrue(delivery.isShutdown());
    }
    @Test void notificationArrivingDuringDeliveryIsNotLost() throws Exception {
        var delivery = new ManualDelivery(); var emitter = mock(SseEmitter.class);
        try (var feed = new DriverRideNotifications(delivery, () -> emitter)) {
            feed.subscribe("D1"); delivery.drain(); clearInvocations(emitter);
            doAnswer(invocation -> { feed.requestsChanged(); return null; })
                    .doNothing().when(emitter).send(any(SseEmitter.SseEventBuilder.class));
            feed.requestsChanged(); delivery.drain();
            verify(emitter, times(2)).send(any(SseEmitter.SseEventBuilder.class));
        }
    }
    @Test void brokenConnectionDoesNotFailRideCreationOrOtherSubscribers() throws Exception {
        var delivery = new ManualDelivery();
        var broken = mock(SseEmitter.class); var healthy = mock(SseEmitter.class);
        doThrow(new IOException("Disconnected")).when(broken).send(any(SseEmitter.SseEventBuilder.class));
        var emitters = new ArrayDeque<>(List.of(broken, healthy));
        try (var feed = new DriverRideNotifications(delivery, emitters::remove)) {
            feed.subscribe("D1"); feed.subscribe("D2"); delivery.drain();
            assertDoesNotThrow(() -> service(new UberRepository(), feed).requestRide("R", "0", "0", "P",
                    "0.01", "0", "Q", "UBER_GO", null, null));
            feed.requestsChanged(); delivery.drain();
            verify(broken, times(1)).send(any(SseEmitter.SseEventBuilder.class));
            verify(healthy, times(2)).send(any(SseEmitter.SseEventBuilder.class));
        }
    }
    @Test void completionTimeoutAndErrorRemoveSubscriptions() throws Exception {
        for (String kind : List.of("complete", "timeout", "error")) {
            var delivery = new ManualDelivery(); var emitter = mock(SseEmitter.class);
            try (var feed = new DriverRideNotifications(delivery, () -> emitter)) {
                feed.subscribe("D1"); delivery.drain();
                if (kind.equals("error")) {
                    @SuppressWarnings("unchecked") ArgumentCaptor<Consumer<Throwable>> callback = ArgumentCaptor.forClass(Consumer.class);
                    verify(emitter).onError(callback.capture()); callback.getValue().accept(new IOException());
                } else {
                    var callback = ArgumentCaptor.forClass(Runnable.class);
                    if (kind.equals("timeout")) verify(emitter).onTimeout(callback.capture());
                    else verify(emitter).onCompletion(callback.capture());
                    callback.getValue().run();
                }
                clearInvocations(emitter);
                feed.requestsChanged(); delivery.drain();
                verify(emitter, never()).send(any(SseEmitter.SseEventBuilder.class));
            }
        }
    }
    @Test void saturatedOrStoppedDeliveryDisconnectsWithoutThrowing() {
        var delivery = new ManualDelivery(); delivery.shutdown(); var emitter = mock(SseEmitter.class);
        try (var feed = new DriverRideNotifications(delivery, () -> emitter)) {
            assertDoesNotThrow(() -> feed.subscribe("D1"));
            assertDoesNotThrow(() -> { feed.requestsChanged(); });
            verify(emitter).complete();
        }
    }
    @Test void creationOnlySignalsMatchingDriversAndAcceptanceWithdrawsOtherRequests() throws Exception {
        var delivery = new ManualDelivery();
        var first = mock(SseEmitter.class); var far = mock(SseEmitter.class);
        var emitters = new ArrayDeque<>(List.of(first, far));
        var repository = new UberRepository();
        repository.registerDriver(driver("D1", 12.9716)); repository.registerDriver(driver("D2", 13.2));
        try (var feed = new DriverRideNotifications(delivery, emitters::remove)) {
            var service = service(repository, feed);
            service.subscribeDriver("D1"); service.subscribeDriver("D2"); delivery.drain(); clearInvocations(first, far);
            var ride = service.requestRide("R", "12.9716", "77.5946", "MG Road", "12.98", "77.6", "Drop", "UBER_GO", null, null);
            assertEquals(RideStatus.REQUESTED, ride.getStatus());
            delivery.drain();
            verify(first).send(any(SseEmitter.SseEventBuilder.class));
            verify(far, never()).send(any(SseEmitter.SseEventBuilder.class));
            service.acceptRide(ride.getId(), "D1"); delivery.drain();
            assertTrue(service.getAvailableRideRequestsForDriver("D1").isEmpty());
            verify(far).send(any(SseEmitter.SseEventBuilder.class));
            service.cancelTrip(ride.getId()); delivery.drain();
            assertEquals(DriverStatus.AVAILABLE, repository.getDriver("D1").getStatus());
            verify(first, times(3)).send(any(SseEmitter.SseEventBuilder.class));
        }
    }
    @Test void realMvcStreamHasNamedEventAndReconnectCanReadExistingRide() throws Exception {
        var delivery = new ManualDelivery(); var repository = new UberRepository();
        repository.registerDriver(driver("D1", 12.9716));
        try (var feed = new DriverRideNotifications(delivery, () -> new SseEmitter(30_000L))) {
            var service = service(repository, feed);
            var mvc = MockMvcBuilders.standaloneSetup(new UberController(service))
                    .setControllerAdvice(new GlobalExceptionHandler()).build();
            var ride = service.requestRide("R", "12.9716", "77.5946", "MG Road", "12.98", "77.6", "Drop", "UBER_GO", null, null);
            var stream = mvc.perform(get("/api/uber/drivers/D1/events").accept("text/event-stream"))
                    .andExpect(request().asyncStarted()).andExpect(status().isOk()).andReturn();
            delivery.drain(); // MVC flushes headers with the first SSE event.
            assertEquals("no-cache", stream.getResponse().getHeader("Cache-Control"));
            assertEquals("no", stream.getResponse().getHeader("X-Accel-Buffering"));
            assertTrue(stream.getResponse().getContentType().startsWith("text/event-stream"));
            assertTrue(stream.getResponse().getContentAsString().contains("event:requests-changed"));
            assertTrue(stream.getResponse().getContentAsString().contains("data:refresh"));
            mvc.perform(get("/api/uber/drivers/D1/requests"))
                    .andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(ride.getId()));
            feed.close();
            mvc.perform(asyncDispatch(stream)).andExpect(status().isOk());
        }
    }
    @Test void repeatedAcceptanceReturnsSpecific409WithoutChangingTheWinningDriver() throws Exception {
        var delivery = new ManualDelivery(); var repository = new UberRepository();
        repository.registerDriver(driver("D1", 12.9716)); repository.registerDriver(driver("D2", 12.9716));
        try (var feed = new DriverRideNotifications(delivery, SseEmitter::new)) {
            var service = service(repository, feed);
            var ride = service.requestRide("R", "12.9716", "77.5946", "MG Road", "12.98", "77.6", "Drop", "UBER_GO", null, null);
            service.acceptRide(ride.getId(), "D1");
            var mvc = MockMvcBuilders.standaloneSetup(new UberController(service))
                    .setControllerAdvice(new GlobalExceptionHandler()).build();
            for (String driverId : List.of("D1", "D2")) {
                mvc.perform(put("/api/uber/rides/" + ride.getId() + "/accept")
                                .contentType("application/json").content("{\"driverId\":\"" + driverId + "\"}"))
                        .andExpect(status().isConflict())
                        .andExpect(jsonPath("$.code").value("DriverAlreadyAssignedException"))
                        .andExpect(jsonPath("$.status").value(409));
            }
            assertEquals("D1", ride.getDriverId());
            assertEquals(DriverStatus.AVAILABLE, repository.getDriver("D2").getStatus());
        }
    }
    @Test void unknownSubscriberIs404WithoutCreatingAStream() throws Exception {
        var delivery = new ManualDelivery();
        try (var feed = new DriverRideNotifications(delivery, SseEmitter::new)) {
            var mvc = MockMvcBuilders.standaloneSetup(new UberController(service(new UberRepository(), feed)))
                    .setControllerAdvice(new GlobalExceptionHandler()).build();
            mvc.perform(get("/api/uber/drivers/unknown/events").accept("text/event-stream"))
                    .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("DriverNotFoundException"));
            assertTrue(delivery.tasks.isEmpty());
        }
    }
    private Driver driver(String id, double latitude) {
        return new Driver(id, id, "9000000000", VehicleType.UBER_GO, id, new Location(latitude, 77.5946, "Here"));
    }
    private UberService service(UberRepository repository, DriverRideNotifications feed) {
        var standard = new StandardFarePricingStrategy();
        return new UberService(repository, new PaymentProcessor(),
                new FarePricingStrategyFactory(standard, new SurgeFarePricingStrategy(standard)),
                new DriverAssignmentService(repository), feed);
    }
}
