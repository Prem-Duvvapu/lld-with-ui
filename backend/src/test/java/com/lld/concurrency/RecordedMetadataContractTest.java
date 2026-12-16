package com.lld.concurrency;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.config.GlobalExceptionHandler;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/** Checks teaching response names against real controllers and independently checked run facts. */
class RecordedMetadataContractTest {
    record Case(String module, Object controller, String body) {
        @Override public String toString() { return module; }
    }
    static Stream<Case> cases() {
        return Stream.of(
            new Case("bloom-filter", new com.lld.concurrency.bloomfilter.controller.BloomFilterController(
                new com.lld.concurrency.bloomfilter.service.BloomFilterService()),
                "{\"bitSize\":28,\"hashCount\":3,\"addThreads\":3}"),
            new Case("concurrent-hashmap", new com.lld.concurrency.concurrenthashmap.controller.ConcurrentHashMapController(
                new com.lld.concurrency.concurrenthashmap.service.ConcurrentHashMapService()),
                "{\"segments\":4,\"threads\":3,\"incrementsPerThread\":8,\"distinctKeys\":2,\"computeRacers\":3}"),
            new Case("zero-even-odd", new com.lld.concurrency.zeroevenodd.controller.ZeroEvenOddController(
                new com.lld.concurrency.zeroevenodd.service.ZeroEvenOddService()), "{\"n\":15}")
        );
    }
    @ParameterizedTest(name="{0}") @MethodSource("cases")
    void sequenceResponseNamesMatchRealRunAndVerifiedOutcomes(Case sample) throws Exception {
        var json = new ObjectMapper().findAndRegisterModules();
        var mvc = MockMvcBuilders.standaloneSetup(sample.controller())
                .setControllerAdvice(new GlobalExceptionHandler())
                .setMessageConverters(new MappingJackson2HttpMessageConverter(json)).build();
        var response = mvc.perform(post("/api/concurrency/" + sample.module() + "/run")
                .contentType("application/json").content(sample.body())).andReturn().getResponse();
        assertEquals(200, response.getStatus());
        JsonNode result = json.readTree(response.getContentAsByteArray());
        var source = Files.readString(Path.of(System.getProperty("basedir"),
                "../frontend/src/data/sequences/" + sample.module() + ".js"));
        var matcher = Pattern.compile("return RunResult \\{([^}]+)}").matcher(source);
        int describedResponses = 0;
        while (matcher.find()) {
            describedResponses++;
            for (String entry : matcher.group(1).split(",")) {
                String name = entry.trim().split(":", 2)[0].replace("[]", "");
                assertTrue(result.has(name), () -> sample.module() + " claims missing response field " + name);
            }
        }
        assertTrue(describedResponses > 0, "Sequence must describe a response contract");
        assertFalse(result.has("orderedTrace"));
        switch (sample.module()) {
            case "bloom-filter" -> {
                assertFalse(result.path("itemsAdded").isEmpty());
                int addedQueries = 0;
                for (JsonNode query : result.path("queries")) {
                    boolean added = query.path("wasAdded").asBoolean();
                    boolean mightContain = query.path("mightContain").asBoolean();
                    if (added) { addedQueries++; assertTrue(mightContain, "No false negative after successful insertion"); }
                    assertEquals(!added && mightContain, query.path("falsePositive").asBoolean());
                }
                assertEquals(result.path("itemsAdded").size(), addedQueries);
                assertTrue(result.path("falsePositiveDemonstrated").asBoolean());
                var filter = new com.lld.concurrency.bloomfilter.model.BloomFilter(1, 1);
                filter.add("apple");
                assertTrue(filter.mightContain("apple"));
                assertTrue(filter.mightContain("banana"), "Never-added can still query true");
            }
            case "concurrent-hashmap" -> {
                assertEquals(24, result.path("totalIncrements").asLong());
                assertEquals(24, result.path("sumOfFinalCounters").asLong());
                assertEquals(1, result.path("computeExecutions").asInt());
                var scopes = new java.util.HashSet<String>();
                for (JsonNode event : result.path("trace")) scopes.add(event.path("mapScope").asText());
                assertEquals(java.util.Set.of("COUNTERS", "CONFIG"), scopes);
            }
            case "zero-even-odd" -> {
                var expected = new java.util.StringJoiner(" ");
                for (int i = 1; i <= 15; i++) { expected.add("0"); expected.add(Integer.toString(i)); }
                assertEquals(expected.toString(), result.path("result").asText());
                assertEquals(3, result.path("threadCount").asInt());
                assertFalse(result.path("events").isEmpty());
            }
            default -> fail("Unverified case " + sample.module());
        }
    }
}
