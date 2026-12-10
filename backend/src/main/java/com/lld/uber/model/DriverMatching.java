package com.lld.uber.model;

/** One eligibility rule shared by discovery, broadcast and acceptance. */
public final class DriverMatching {
    public static final double RADIUS_KM = 5.0;
    private DriverMatching() {}

    public static boolean canReceive(Driver driver, Ride ride) {
        return driver != null && ride != null && ride.getStatus() == RideStatus.REQUESTED
                && !ride.isDeclinedBy(driver.getId())
                && isNearbyAvailable(driver, ride.getPickup(), ride.getVehicleType(), RADIUS_KM);
    }

    public static boolean isNearbyAvailable(Driver driver, Location pickup, VehicleType type, double radiusKm) {
        return driver != null && driver.getStatus() == DriverStatus.AVAILABLE
                && type != null && driver.getVehicleType() == type
                && valid(driver.getCurrentLocation()) && valid(pickup)
                && driver.getCurrentLocation().distanceTo(pickup) <= radiusKm;
    }

    private static boolean valid(Location location) {
        return location != null && Double.isFinite(location.getLatitude())
                && Double.isFinite(location.getLongitude())
                && Math.abs(location.getLatitude()) <= 90 && Math.abs(location.getLongitude()) <= 180;
    }
}
