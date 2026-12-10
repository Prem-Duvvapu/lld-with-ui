package com.lld.uber.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.lld.uber.model.Location;
import com.lld.uber.model.VehicleType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

/** Typed API input; keeps validation and JSON details out of the mutable domain Location. */
public record RideRequest(
        @NotBlank String userId,
        @NotNull @Valid LocationInput pickup,
        @NotNull @Valid LocationInput dropoff,
        VehicleType vehicleType,
        Double fare,
        Double distanceKm) {
    public RideRequest {
        if (userId == null) userId = "RIDER-001";
        if (vehicleType == null) vehicleType = VehicleType.UBER_GO;
    }

    public record LocationInput(
            @JsonAlias("lat") @NotNull @DecimalMin("-90") @DecimalMax("90") Double latitude,
            @JsonAlias("lng") @NotNull @DecimalMin("-180") @DecimalMax("180") Double longitude,
            String label) {
        public Location toLocation(String defaultLabel) {
            return new Location(latitude, longitude, label == null || label.isBlank() ? defaultLabel : label);
        }
    }
}
