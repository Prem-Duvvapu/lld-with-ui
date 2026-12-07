package com.lld.concurrency.fizzbuzz;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.lld.config.GlobalExceptionHandler;
import com.lld.concurrency.fizzbuzz.controller.FizzBuzzController;
import com.lld.concurrency.fizzbuzz.service.FizzBuzzService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Actual Java threads and actual HTTP serialization, without an application server. */
class FizzBuzzRecordedUxTest {
    private static final String URL = "/api/concurrency/fizz-buzz/run";
    private final ObjectMapper json = new ObjectMapper().findAndRegisterModules();
    private MockMvc mvc;

    @BeforeEach
    void setup() {
        mvc = MockMvcBuilders.standaloneSetup(new FizzBuzzController(new FizzBuzzService()))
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
    void actualRecordingAndCommittedFixtureMeetIndependentTraceContract() throws Exception {
        JsonNode recording = run("{\"n\":30}");
        verify(recording, 30);
        // Explicit output destination for initial fixture capture; normal test runs never write source.
        String destination = System.getProperty("recorded.ux.fixtures");
        if (destination != null) {
            Path directory = Path.of(destination);
            Files.createDirectories(directory);
            Files.writeString(directory.resolve("recording.json"),
                    json.writerWithDefaultPrettyPrinter().writeValueAsString(recording));
        }
        Path fixture = Path.of(System.getProperty("basedir"),
                "../frontend/src/lld/fizz-buzz/__fixtures__/recording.json");
        verify(json.readTree(Files.readString(fixture)), 30);
        JsonNode next = run("{\"n\":1}");
        verify(next, 1);
        assertNotEquals(recording.path("runId"), next.path("runId"));
        verify(recording, 30); // Fresh run cannot rewrite an earlier response.
    }

    @Test
    void boundaryAndAllCategoryRunsHaveExactlyOneCorrectPrintForEveryIndex() throws Exception {
        for (int n : new int[]{1, 15, 16, 3000}) verify(run("{\"n\":" + n + "}"), n);
    }

    @Test
    void absentAndNullableSettingsUseServerDefaults() throws Exception {
        for (String body : new String[]{null, "{}", "{\"n\":null}"})
            verify(run(body), FizzBuzzService.DEFAULT_N);
    }

    @Test
    void invalidBoundsReturnTypedReadableErrorsBeforeAnyRecording() throws Exception {
        for (int value : new int[]{0, -1, 3001}) {
            JsonNode error = json.readTree(mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"n\":" + value + "}")).andExpect(status().isBadRequest())
                    .andReturn().getResponse().getContentAsString());
            verifyError(error, "InvalidFizzBuzzParametersException");
            assertTrue(error.path("error").asText().contains("n"));
            assertFalse(error.has("events"));
        }
    }

    @Test
    void malformedAndUnrepresentableBodiesUseSharedFrameworkErrors() throws Exception {
        for (String body : new String[]{"{", "{\"n\":{}}", "{\"n\":[]}", "{\"n\":true}",
                "{\"n\":2147483648}"}) {
            JsonNode error = json.readTree(mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON)
                    .content(body)).andExpect(status().isBadRequest())
                    .andReturn().getResponse().getContentAsString());
            verifyError(error, "BAD_REQUEST");
        }
    }

    @Test
    void diagramResponseFieldsExistInActualMockMvcSerialization() throws Exception {
        JsonNode result = run("{\"n\":5}");
        verify(result, 5);
        Path source = Path.of(System.getProperty("basedir"), "../frontend/src/data/sequences/fizz-buzz.js");
        var response = Pattern.compile("return RunResult \\{([^}]+)}")
                .matcher(Files.readString(source));
        assertTrue(response.find(), "Sequence must describe the actual response");
        for (String entry : response.group(1).split(",")) {
            String field = entry.trim().split(":", 2)[0].replace("[]", "");
            assertTrue(result.has(field), () -> "Sequence claims nonexistent serialized field: " + field);
        }
        assertTrue(result.has("events"));
        assertFalse(result.has("orderedTrace"));
    }

    @Test
    void checkerRejectsWrongTokensRolesAndLostPrintsRatherThanOnlyCheckingCounts() throws Exception {
        JsonNode actual = run("{\"n\":15}");
        verify(actual, 15);
        ObjectNode wrongToken = actual.deepCopy();
        for (JsonNode event : wrongToken.path("events")) {
            if (event.path("type").asText().equals("FIZZBUZZ_PRINTED")) {
                ((ObjectNode) event).put("token", "15"); break;
            }
        }
        assertThrows(AssertionError.class, () -> verify(wrongToken, 15));
        ObjectNode wrongRole = actual.deepCopy();
        for (JsonNode event : wrongRole.path("events")) {
            if (event.path("type").asText().endsWith("_PRINTED")) {
                ((ObjectNode) event).put("threadName", "fizz-thread"); break;
            }
        }
        assertThrows(AssertionError.class, () -> verify(wrongRole, 15));
        ObjectNode lostPrint = actual.deepCopy();
        var events = (com.fasterxml.jackson.databind.node.ArrayNode) lostPrint.path("events");
        for (int i = 0; i < events.size(); i++) {
            if (events.get(i).path("type").asText().endsWith("_PRINTED")) {
                events.remove(i); break;
            }
        }
        assertThrows(AssertionError.class, () -> verify(lostPrint, 15));
    }

    private void verifyError(JsonNode error, String code) {
        assertEquals(Set.of("error", "code", "status", "timestamp"), fields(error));
        assertEquals(400, error.path("status").asInt());
        assertEquals(code, error.path("code").asText());
        assertFalse(error.path("error").asText().isBlank());
        assertFalse(error.path("timestamp").isNull());
        assertFalse(error.path("timestamp").asText().isBlank());
    }

    private Set<String> fields(JsonNode node) {
        Set<String> names = new HashSet<>();
        node.fieldNames().forEachRemaining(names::add);
        return names;
    }

    private void verify(JsonNode result, int count) {
        assertEquals(Set.of("runId", "n", "threadCount", "result", "startedAt", "finishedAt",
                "durationMillis", "elapsedNanos", "events"), fields(result));
        assertEquals(count, result.path("n").asInt());
        assertEquals(4, result.path("threadCount").asInt());
        assertFalse(result.path("runId").asText().isBlank());
        assertFalse(result.path("startedAt").asText().isBlank());
        assertFalse(result.path("finishedAt").asText().isBlank());
        assertTrue(result.path("durationMillis").asLong() >= 0);
        assertTrue(result.path("elapsedNanos").asLong() >= 0);
        JsonNode events = result.path("events");
        assertTrue(events.isArray());
        Map<String, Integer> lastAttempts = new HashMap<>();
        Set<String> workers = new HashSet<>(), completedChecks = new HashSet<>();
        Map<String, Integer> printCounts = new HashMap<>();
        StringBuilder output = new StringBuilder();
        long previousElapsed = -1;
        int printed = 0;
        for (int i = 0; i < events.size(); i++) {
            JsonNode event = events.get(i);
            assertEquals(i + 1, event.path("sequence").asInt());
            long elapsed = event.path("elapsedNanos").asLong();
            assertTrue(elapsed >= previousElapsed);
            assertTrue(elapsed <= result.path("elapsedNanos").asLong());
            previousElapsed = elapsed;
            assertFalse(event.path("timestamp").isNull());
            assertFalse(event.path("timestamp").asText().isBlank());
            String type = event.path("type").asText(), worker = event.path("threadName").asText();
            String role = worker.replace("-thread", "").toUpperCase(java.util.Locale.ROOT);
            assertTrue(Set.of("NUMBER", "FIZZ", "BUZZ", "FIZZBUZZ").contains(role));
            assertTrue(type.equals(role + "_ATTEMPT") || type.equals(role + "_PRINTED"));
            workers.add(worker);
            int value = event.path("n").asInt();
            assertEquals(printed + 1, value, "Recorded counter must match actual committed prefix");
            if (type.endsWith("_ATTEMPT")) {
                assertTrue(event.path("token").isNull());
                lastAttempts.put(worker, value);
                if (value == count + 1) completedChecks.add(worker);
            } else {
                assertTrue(value <= count);
                assertEquals(value, lastAttempts.get(worker));
                String expectedRole = value % 15 == 0 ? "FIZZBUZZ" : value % 3 == 0 ? "FIZZ"
                        : value % 5 == 0 ? "BUZZ" : "NUMBER";
                String expectedToken = value % 15 == 0 ? "FizzBuzz" : value % 3 == 0 ? "Fizz"
                        : value % 5 == 0 ? "Buzz" : Integer.toString(value);
                assertEquals(expectedRole, role);
                assertEquals(expectedToken, event.path("token").asText());
                if (printed > 0) output.append(' ');
                output.append(expectedToken);
                printed++;
                printCounts.merge(role, 1, Integer::sum);
            }
        }
        assertEquals(count, printed);
        assertEquals(output.toString(), result.path("result").asText());
        assertEquals(Set.of("number-thread", "fizz-thread", "buzz-thread", "fizzbuzz-thread"), workers);
        assertEquals(workers, completedChecks);
        assertEquals(count / 15, printCounts.getOrDefault("FIZZBUZZ", 0));
        assertEquals(count / 3 - count / 15, printCounts.getOrDefault("FIZZ", 0));
        assertEquals(count / 5 - count / 15, printCounts.getOrDefault("BUZZ", 0));
        assertEquals(count - count / 3 - count / 5 + count / 15, printCounts.getOrDefault("NUMBER", 0));
    }
}
