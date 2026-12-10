package com.lld.uber;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.config.GlobalExceptionHandler;
import com.lld.uber.controller.UberController;
import com.lld.uber.model.*;
import com.lld.uber.payment.PaymentProcessor;
import com.lld.uber.repository.UberRepository;
import com.lld.uber.service.*;
import com.lld.uber.strategy.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class UberRideRequestTest {
    private UberRepository repository;
    private MockMvc mvc;
    private final ObjectMapper json = new ObjectMapper();
    private static final String BODY = """
        {"userId":"R1","pickup":{"latitude":12.9716,"longitude":77.5946,"label":"  MG Road  "},
         "dropoff":{"latitude":12.9352,"longitude":77.6245,"label":"Koramangala"},"vehicleType":"UBER_GO"}
        """;
    @BeforeEach void setup() {
        repository = new UberRepository();
        repository.registerDriver(new Driver("D1", "Rajesh", "9000000000", VehicleType.UBER_GO,
                "KA-01", new Location(12.9716, 77.5946, "MG Road")));
        var standard = new StandardFarePricingStrategy();
        var service = new UberService(repository, new PaymentProcessor(),
                new FarePricingStrategyFactory(standard, new SurgeFarePricingStrategy(standard)),
                new DriverAssignmentService(repository));
        mvc = MockMvcBuilders.standaloneSetup(new UberController(service))
                .setControllerAdvice(new GlobalExceptionHandler()).build();
    }
    @Test void nestedLocationsCreateADriverVisibleRideWithTheExactLabels() throws Exception {
        var response = mvc.perform(post("/api/uber/rides").contentType("application/json").content(BODY))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("REQUESTED"))
                .andExpect(jsonPath("$.pickup.latitude").value(12.9716))
                .andExpect(jsonPath("$.pickup.longitude").value(77.5946))
                .andExpect(jsonPath("$.pickup.label").value("  MG Road  "))
                .andExpect(jsonPath("$.dropoff.label").value("Koramangala"))
                .andReturn();
        String id = json.readTree(response.getResponse().getContentAsString()).get("id").asText();
        mvc.perform(get("/api/uber/drivers/D1/requests"))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(id));
        assertEquals(1, repository.getAllRides().size());
    }
    @Test void coordinateZeroIsValidAndOmittedOptionalFieldsKeepTheirDefaults() throws Exception {
        mvc.perform(post("/api/uber/rides").contentType("application/json").content("""
                {"pickup":{"latitude":0,"longitude":0},"dropoff":{"lat":0,"lng":0}}
                """))
                .andExpect(status().isOk()).andExpect(jsonPath("$.userId").value("RIDER-001"))
                .andExpect(jsonPath("$.vehicleType").value("UBER_GO"))
                .andExpect(jsonPath("$.pickup.label").value("Pickup"))
                .andExpect(jsonPath("$.dropoff.label").value("Dropoff"));
    }
    @Test void coordinateExtremesAreAllowed() throws Exception {
        mvc.perform(post("/api/uber/rides").contentType("application/json").content("""
                {"pickup":{"latitude":-90,"longitude":-180},"dropoff":{"latitude":90,"longitude":180}}
                """))
                .andExpect(status().isOk()).andExpect(jsonPath("$.pickup.latitude").value(-90))
                .andExpect(jsonPath("$.dropoff.longitude").value(180));
    }
    @ParameterizedTest
    @ValueSource(strings = {
        "{}", "{\"pickup\":null,\"dropoff\":null}",
        "{\"pickup\":{},\"dropoff\":{}}",
        "{\"pickup\":{\"latitude\":null,\"longitude\":0},\"dropoff\":{\"latitude\":0,\"longitude\":0}}",
        "{\"pickup\":{\"latitude\":91,\"longitude\":0},\"dropoff\":{\"latitude\":0,\"longitude\":0}}",
        "{\"pickup\":{\"latitude\":-91,\"longitude\":0},\"dropoff\":{\"latitude\":0,\"longitude\":0}}",
        "{\"pickup\":{\"latitude\":0,\"longitude\":181},\"dropoff\":{\"latitude\":0,\"longitude\":0}}",
        "{\"pickup\":{\"latitude\":0,\"longitude\":0},\"dropoff\":{\"latitude\":0,\"longitude\":-181}}",
        "{\"pickup\":{\"latitude\":\"NaN\",\"longitude\":0},\"dropoff\":{\"latitude\":0,\"longitude\":0}}",
        "{\"pickup\":{\"latitude\":0,\"longitude\":0},\"dropoff\":{\"latitude\":\"Infinity\",\"longitude\":0}}",
        "{\"userId\":\" \",\"pickup\":{\"latitude\":0,\"longitude\":0},\"dropoff\":{\"latitude\":0,\"longitude\":0}}",
        "{\"vehicleType\":\"INVALID\",\"pickup\":{\"latitude\":0,\"longitude\":0},\"dropoff\":{\"latitude\":0,\"longitude\":0}}",
        "{\"pickupLat\":0,\"pickupLng\":0,\"dropoffLat\":0,\"dropoffLng\":0}"
    })
    void invalidOrMissingCoordinatesReturnTyped400WithoutSavingARide(String body) throws Exception {
        mvc.perform(post("/api/uber/rides").contentType("application/json").content(body))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.error").isNotEmpty())
                .andExpect(jsonPath("$.status").value(400));
        assertTrue(repository.getAllRides().isEmpty());
        assertEquals(DriverStatus.AVAILABLE, repository.getDriver("D1").getStatus());
    }
}
