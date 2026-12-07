package com.lld.concurrency.h2o;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.config.GlobalExceptionHandler;
import com.lld.concurrency.h2o.controller.H2OController;
import com.lld.concurrency.h2o.service.H2OService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashSet;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Actual synchronous Java runs through MockMvc; no HTTP server or invented replay facts. */
class H2ORecordedUxTest {
    private final ObjectMapper json = new ObjectMapper().findAndRegisterModules();
    private MockMvc mvc;
    private static final String URL = "/api/concurrency/h2o/run";

    @BeforeEach
    void setup() {
        mvc = MockMvcBuilders.standaloneSetup(new H2OController(new H2OService()))
                .setControllerAdvice(new GlobalExceptionHandler())
                .setMessageConverters(new MappingJackson2HttpMessageConverter(json)).build();
    }

    private JsonNode run(String body) throws Exception {
        var request = post(URL).contentType(MediaType.APPLICATION_JSON);
        if (body != null) request.content(body);
        return json.readTree(mvc.perform(request).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());
    }

    @Test
    void recordsActualJavaFactsForReplayAndOptionalBrowserFixture() throws Exception {
        JsonNode result = run("{\"moleculeCount\":13}");
        verify(result, 13);
        Path browserFixture = Path.of(System.getProperty("basedir"), "../frontend/src/lld/h2o/__fixtures__/recording.json");
        verify(json.readTree(Files.readString(browserFixture)), 13);
        export("h2o-run.json", result);
        JsonNode small = run("{\"moleculeCount\":1}");
        verify(small, 1);
        export("h2o-small.json", small);
        assertNotEquals(result.path("runId").asText(), small.path("runId").asText());
        verify(result, 13); // A new experiment leaves the earlier detached recording intact.
    }

    @Test
    void omittedBodyAndNullableSettingUseServerDefaults() throws Exception {
        for (String body : new String[]{null, "{}", "{\"moleculeCount\":null}"}) {
            verify(run(body), H2OService.DEFAULT_MOLECULE_COUNT);
        }
    }

    @Test
    void serverRejectsOutOfRangeSettingsWithSharedErrorContract() throws Exception {
        for (int value : new int[]{0, -1, 151}) {
            var response = mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"moleculeCount\":" + value + "}"))
                    .andExpect(status().isBadRequest()).andReturn().getResponse();
            JsonNode error = json.readTree(response.getContentAsString());
            assertEquals(400, error.path("status").asInt());
            assertEquals("InvalidH2OParametersException", error.path("code").asText());
            assertTrue(error.path("error").asText().contains("moleculeCount"));
            assertFalse(error.path("timestamp").asText().isBlank());
            if (value == 151) export("h2o-invalid.json", error);
        }
    }

    @Test
    void malformedAndUnrepresentableBodiesUseReadableErrors() throws Exception {
        for (String body : new String[]{"{", "{\"moleculeCount\":{}}", "{\"moleculeCount\":2147483648}"}) {
            JsonNode error = json.readTree(mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON)
                    .content(body)).andExpect(status().isBadRequest())
                    .andReturn().getResponse().getContentAsString());
            assertEquals("BAD_REQUEST", error.path("code").asText());
            assertEquals(400, error.path("status").asInt());
            assertFalse(error.path("error").asText().isBlank());
        }
    }

    @Test
    void sequenceResponseUsesFieldsFromActualJavaSerialization() throws Exception {
        JsonNode result = run("{\"moleculeCount\":1}");
        Path source = Path.of(System.getProperty("basedir"), "../frontend/src/data/sequences/h2o.js");
        var response = java.util.regex.Pattern.compile("return RunResult \\{([^}]+)}")
                .matcher(Files.readString(source));
        assertTrue(response.find(), "Sequence must explain the actual returned RunResult");
        for (String entry : response.group(1).split(",")) {
            String field = entry.trim().split(":", 2)[0].replace("[]", "");
            assertTrue(result.has(field), () -> "Sequence claims nonexistent serialized field: " + field);
        }
        assertTrue(result.has("events"));
    }

    private void export(String filename, JsonNode value) throws Exception {
        String folder = System.getProperty("recorded.ux.fixtures");
        if (folder == null) return;
        Path destination = Path.of(folder);
        Files.createDirectories(destination);
        Files.writeString(destination.resolve(filename), json.writerWithDefaultPrettyPrinter().writeValueAsString(value));
    }

    private void verify(JsonNode result, int count) {
        assertEquals(count, result.path("moleculeCount").asInt());
        assertFalse(result.path("runId").asText().isBlank());
        assertFalse(result.path("startedAt").asText().isBlank());
        assertFalse(result.path("finishedAt").asText().isBlank());
        assertTrue(result.path("durationMillis").asLong() >= 0);
        assertTrue(result.path("elapsedNanos").asLong() >= 0);
        assertFalse(result.has("orderedTrace"));
        JsonNode events = result.path("events");
        assertEquals(count * 3, result.path("threadCount").asInt());
        assertEquals(count * 2, result.path("hydrogenCount").asInt());
        assertEquals(count, result.path("oxygenCount").asInt());
        assertEquals(String.join(" ", java.util.Collections.nCopies(count, "H O H")), result.path("result").asText());
        assertEquals(count * 10, events.size());
        Set<String> attempted = new HashSet<>(), acquired = new HashSet<>(), departed = new HashSet<>();
        int bonds = 0;
        for (int index = 0; index < events.size(); index++) {
            JsonNode event = events.get(index);
            String type = event.path("type").asText(), worker = event.path("threadName").asText();
            assertEquals(index + 1, event.path("sequence").asInt());
            assertTrue(event.path("elapsedNanos").asLong() >= 0);
            assertEquals(0, event.path("outputLength").asInt() % 3); // Token count, not character count.
            if (type.endsWith("ATTEMPT")) assertTrue(attempted.add(worker));
            else if (type.endsWith("ACQUIRED")) {
                assertTrue(attempted.contains(worker));
                assertTrue(acquired.add(worker));
            } else if (type.equals("MOLECULE_BONDED")) {
                assertEquals(3, acquired.size()); // Bonding does not record individual departures.
                assertEquals(2, acquired.stream().filter(name -> name.startsWith("H-")).count());
                assertEquals("H2O-" + ++bonds, event.path("item").asText());
                assertEquals(bonds * 3, event.path("outputLength").asInt());
            } else if (type.endsWith("DEPARTED")) {
                assertTrue(acquired.remove(worker));
                assertTrue(departed.add(worker));
            } else fail("Unexpected event: " + type);
        }
        assertEquals(count, bonds);
        assertEquals(count * 3, attempted.size());
        assertEquals(attempted, departed);
        assertTrue(acquired.isEmpty());
    }
}
