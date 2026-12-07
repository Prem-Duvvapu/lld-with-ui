package com.lld.concurrency.foobar;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.config.GlobalExceptionHandler;
import com.lld.concurrency.foobar.controller.FooBarController;
import com.lld.concurrency.foobar.service.FooBarService;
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
class FooBarRecordedUxTest {
    private final ObjectMapper json = new ObjectMapper().findAndRegisterModules();
    private MockMvc mvc;
    private static final String URL = "/api/concurrency/foo-bar/run";

    @BeforeEach
    void setup() {
        mvc = MockMvcBuilders.standaloneSetup(new FooBarController(new FooBarService()))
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
        JsonNode result = run("{\"n\":13}");
        verify(result, 13);
        Path browserFixture = Path.of(System.getProperty("basedir"), "../frontend/src/lld/foo-bar/__fixtures__/recording.json");
        verify(json.readTree(Files.readString(browserFixture)), 13);
        export("foo-bar-run.json", result);
        JsonNode small = run("{\"n\":1}");
        verify(small, 1);
        export("foo-bar-small.json", small);
        assertNotEquals(result.path("runId").asText(), small.path("runId").asText());
        verify(result, 13); // A new experiment leaves the earlier detached recording intact.
    }

    @Test
    void omittedBodyAndNullableSettingUseServerDefaults() throws Exception {
        for (String body : new String[]{null, "{}", "{\"n\":null}"}) {
            verify(run(body), FooBarService.DEFAULT_N);
        }
    }

    @Test
    void serverRejectsOutOfRangeSettingsWithSharedErrorContract() throws Exception {
        for (int value : new int[]{0, -1, 1001}) {
            var response = mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"n\":" + value + "}"))
                    .andExpect(status().isBadRequest()).andReturn().getResponse();
            JsonNode error = json.readTree(response.getContentAsString());
            assertEquals(400, error.path("status").asInt());
            assertEquals("InvalidFooBarParametersException", error.path("code").asText());
            assertTrue(error.path("error").asText().contains("n"));
            assertFalse(error.path("timestamp").asText().isBlank());
            if (value == 1001) export("foo-bar-invalid.json", error);
        }
    }

    @Test
    void malformedAndUnrepresentableBodiesUseReadableErrors() throws Exception {
        for (String body : new String[]{"{", "{\"n\":{}}", "{\"n\":2147483648}"}) {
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
        JsonNode result = run("{\"n\":3}");
        Path source = Path.of(System.getProperty("basedir"), "../frontend/src/data/sequences/foo-bar.js");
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
        assertEquals(count, result.path("n").asInt());
        assertFalse(result.path("runId").asText().isBlank());
        assertFalse(result.path("startedAt").asText().isBlank());
        assertFalse(result.path("finishedAt").asText().isBlank());
        assertTrue(result.path("durationMillis").asLong() >= 0);
        assertTrue(result.path("elapsedNanos").asLong() >= 0);
        assertFalse(result.has("orderedTrace"));
        JsonNode events = result.path("events");
        assertEquals(2, result.path("threadCount").asInt());
        assertEquals("foobar".repeat(count), result.path("result").asText());
        assertEquals(count * 4, events.size());
        Set<String> attempts = new HashSet<>();
        int printed = 0;
        for (int index = 0; index < events.size(); index++) {
            JsonNode event = events.get(index);
            assertEquals(index + 1, event.path("sequence").asInt());
            assertTrue(event.path("elapsedNanos").asLong() >= 0);
            String type = event.path("type").asText(), worker = event.path("threadName").asText();
            int repetition = event.path("repetition").asInt();
            assertTrue(repetition >= 1 && repetition <= count);
            if (type.endsWith("ATTEMPT")) assertTrue(attempts.add(worker + repetition));
            else {
                assertTrue(attempts.contains(worker + repetition));
                boolean foo = printed % 2 == 0;
                assertEquals(foo ? "FOO_PRINTED" : "BAR_PRINTED", type);
                assertEquals(foo ? "foo" : "bar", event.path("item").asText());
                assertEquals(foo ? "foo-thread" : "bar-thread", worker);
                assertEquals(printed / 2 + 1, repetition);
                printed++;
            }
        }
        assertEquals(count * 2, printed);
        assertEquals(count * 2, attempts.size());
    }
}
