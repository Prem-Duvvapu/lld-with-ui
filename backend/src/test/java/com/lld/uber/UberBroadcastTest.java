package com.lld.uber;

import com.lld.uber.exception.*;
import com.lld.uber.model.*;
import com.lld.uber.payment.PaymentProcessor;
import com.lld.uber.repository.UberRepository;
import com.lld.uber.service.*;
import com.lld.uber.strategy.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.util.Map;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.ReentrantLock;
import static org.junit.jupiter.api.Assertions.*;

class UberBroadcastTest {
    private UberRepository repository;
    private DriverAssignmentService assignment;
    private UberService service;
    private final Location pickup = new Location(12.9716, 77.5946, "MG Road");

    @BeforeEach void setup() {
        repository = new UberRepository();
        assignment = new DriverAssignmentService(repository);
        var standard = new StandardFarePricingStrategy();
        service = new UberService(repository, new PaymentProcessor(),
                new FarePricingStrategyFactory(standard, new SurgeFarePricingStrategy(standard)), assignment);
    }
    private Driver driver(String id, VehicleType type, Location location) {
        var d = new Driver(id, id, "9000000000", type, id, location);
        repository.registerDriver(d);
        return d;
    }
    private Ride ride() {
        return service.requestRide("R1", "12.9716", "77.5946", "MG Road",
                "12.9352", "77.6245", "Drop", "UBER_GO", null, null);
    }
    @Test void nearbyMatchingDriverSeesRide() {
        driver("D1", VehicleType.UBER_GO, pickup);
        var ride = ride();
        assertEquals(java.util.List.of(ride), service.getAvailableRideRequestsForDriver("D1"));
    }
    @Test void distantDriverCannotSeeOrAcceptRide() {
        driver("D1", VehicleType.UBER_GO, new Location(13.2, 77.8, "Far"));
        var ride = ride();
        assertTrue(service.getAvailableRideRequestsForDriver("D1").isEmpty());
        assertThrows(DriverUnavailableException.class, () -> service.acceptRide(ride.getId(), "D1"));
        assertEquals(RideStatus.REQUESTED, ride.getStatus());
    }
    @Test void offlineDriverSeesNoRequests() {
        driver("D1", VehicleType.UBER_GO, pickup).setStatus(DriverStatus.OFFLINE);
        ride();
        assertTrue(service.getAvailableRideRequestsForDriver("D1").isEmpty());
    }
    @Test void wrongVehicleCannotAcceptByCallingEndpointDirectly() {
        var driver = driver("D1", VehicleType.UBER_XL, pickup);
        var ride = ride();
        assertThrows(DriverUnavailableException.class, () -> service.acceptRide(ride.getId(), "D1"));
        assertEquals(DriverStatus.AVAILABLE, driver.getStatus());
        assertNull(ride.getDriverId());
    }
    @Test void declinedDriverCannotAcceptAgain() {
        driver("D1", VehicleType.UBER_GO, pickup);
        var ride = ride();
        service.declineRide(ride.getId(), "D1");
        assertThrows(DriverUnavailableException.class, () -> service.acceptRide(ride.getId(), "D1"));
    }
    @Test void missingLocationCannotSeeOrAcceptRide() {
        driver("D1", VehicleType.UBER_GO, null);
        var ride = ride();
        assertTrue(service.getAvailableRideRequestsForDriver("D1").isEmpty());
        assertThrows(DriverUnavailableException.class, () -> service.acceptRide(ride.getId(), "D1"));
    }
    @Test void invalidCoordinatesCannotMatch() {
        driver("D1", VehicleType.UBER_GO, new Location(Double.NaN, 77.5, "Invalid"));
        ride();
        assertTrue(service.getAvailableRideRequestsForDriver("D1").isEmpty());
    }
    @Test void fiveKilometerBoundaryIsInclusive() {
        var origin = new Location(0, 0, "Origin");
        var ride = new Ride("R", "R1", origin, origin, 1, 10, VehicleType.UBER_GO);
        var atBoundary = driver("D1", VehicleType.UBER_GO,
                new Location(Math.toDegrees(5.0 / 6371), 0, "Boundary"));
        assertTrue(DriverMatching.canReceive(atBoundary, ride));
        atBoundary.setCurrentLocation(new Location(Math.toDegrees(5.001 / 6371), 0, "Outside"));
        assertFalse(DriverMatching.canReceive(atBoundary, ride));
    }
    @Test void activeDriverCannotBeManuallyMadeAvailable() {
        driver("D1", VehicleType.UBER_GO, pickup);
        var ride = ride();
        service.acceptRide(ride.getId(), "D1");
        assertThrows(DriverUnavailableException.class,
                () -> service.updateDriverStatus("D1", DriverStatus.AVAILABLE));
        assertEquals(DriverStatus.ON_TRIP, repository.getDriver("D1").getStatus());
    }
    @Test void alreadyAssignedRideHasASpecificConflictForSameOrDifferentDriver() {
        driver("D1", VehicleType.UBER_GO, pickup);
        driver("D2", VehicleType.UBER_GO, pickup);
        var ride = ride();
        service.acceptRide(ride.getId(), "D1");
        var failure = assertThrows(DriverAlreadyAssignedException.class,
                () -> service.acceptRide(ride.getId(), "D2"));
        assertEquals("Ride " + ride.getId() + " already has driver D1", failure.getMessage());
        assertThrows(DriverAlreadyAssignedException.class, () -> assignment.assign(ride, "D1"));
        assertEquals("D1", ride.getDriverId());
        assertEquals(DriverStatus.AVAILABLE, repository.getDriver("D2").getStatus());
    }
    @Test void cancelledRideCannotBeAssignedDirectly() {
        driver("D1", VehicleType.UBER_GO, pickup);
        var ride = ride();
        service.cancelTrip(ride.getId());
        assertThrows(InvalidRideTransitionException.class, () -> assignment.assign(ride, "D1"));
        assertEquals(RideStatus.CANCELLED, ride.getStatus());
    }
    @Test void cancellationWaitsForAnInFlightAcceptanceAndThenReleasesDriver() throws Exception {
        driver("D1", VehicleType.UBER_GO, pickup);
        var ride = ride();
        var field = DriverAssignmentService.class.getDeclaredField("driverLocks");
        field.setAccessible(true); // Test-only gate at the existing driver-lock boundary.
        @SuppressWarnings("unchecked")
        var locks = (Map<String, ReentrantLock>) field.get(assignment);
        var gate = locks.computeIfAbsent("D1", id -> new ReentrantLock(true));
        var failure = new AtomicReference<Throwable>();
        Thread accept = new Thread(() -> {
            try { service.acceptRide(ride.getId(), "D1"); } catch (Throwable t) { failure.set(t); }
        }, "uber-test-accept");
        Thread cancel = new Thread(() -> {
            try { service.cancelTrip(ride.getId()); } catch (Throwable t) { failure.set(t); }
        }, "uber-test-cancel");
        gate.lock();
        try {
            accept.start();
            awaitWaiting(accept);
            cancel.start();
            awaitWaiting(cancel);
            assertTrue(cancel.isAlive(), "Cancellation must acquire the same ride lock, not return early");
        } finally {
            gate.unlock();
            accept.join(3000); cancel.join(3000);
            if (accept.isAlive()) accept.interrupt();
            if (cancel.isAlive()) cancel.interrupt();
            accept.join(3000); cancel.join(3000);
        }
        assertFalse(accept.isAlive()); assertFalse(cancel.isAlive());
        assertNull(failure.get());
        assertEquals(RideStatus.CANCELLED, ride.getStatus());
        assertEquals(DriverStatus.AVAILABLE, repository.getDriver("D1").getStatus());
    }
    private static void awaitWaiting(Thread thread) throws Exception {
        long until = System.nanoTime() + TimeUnit.SECONDS.toNanos(3);
        while (thread.isAlive() && thread.getState() != Thread.State.WAITING && System.nanoTime() < until)
            Thread.onSpinWait();
        assertTrue(thread.getState() == Thread.State.WAITING || !thread.isAlive(), "Worker never reached lock boundary");
    }
}
