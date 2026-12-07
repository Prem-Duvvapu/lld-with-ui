package com.lld.concurrency.blockingqueue;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lld.config.GlobalExceptionHandler;
import com.lld.concurrency.blockingqueue.controller.BlockingQueueController;
import com.lld.concurrency.blockingqueue.service.BlockingQueueService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Real controller/service/queue JSON delivery; no server and no scheduler-distribution requirement. */
class BlockingQueueRecordedUxTest {
    private static final String URL = "/api/concurrency/blocking-queue/run";
    private final ObjectMapper json = new ObjectMapper().findAndRegisterModules();
    private MockMvc mvc;

    @BeforeEach
    void setup() {
        mvc = MockMvcBuilders.standaloneSetup(new BlockingQueueController(new BlockingQueueService()))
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
    void recordsRealFifoFactsAndExportsOptionalBrowserRecording() throws Exception {
        JsonNode result = run("{\"capacity\":5,\"producers\":3,\"consumers\":2,\"itemsPerProducer\":8}");
        verify(result, 5, 3, 2, 8);
        export("blocking-queue-run.json", result);
        JsonNode small = run("{\"capacity\":1,\"producers\":1,\"consumers\":1,\"itemsPerProducer\":1}");
        verify(small, 1, 1, 1, 1);
        export("blocking-queue-small.json", small);
        assertNotEquals(result.path("runId").asText(), small.path("runId").asText());
        verify(result, 5, 3, 2, 8);
    }

    @Test
    void omittedNullableAndPartialSettingsUseServerDefaults() throws Exception {
        for (String body : new String[]{null, "{}", "{\"capacity\":null,\"producers\":null,\"consumers\":null,\"itemsPerProducer\":null}"}) {
            verify(run(body), 5, 2, 2, 5);
        }
        verify(run("{\"capacity\":1}"), 1, 2, 2, 5);
    }

    @Test
    void supportsBothInclusiveRequestBoundaries() throws Exception {
        verify(run("{\"capacity\":1,\"producers\":1,\"consumers\":1,\"itemsPerProducer\":1}"), 1, 1, 1, 1);
        verify(run("{\"capacity\":50,\"producers\":12,\"consumers\":12,\"itemsPerProducer\":50}"), 50, 12, 12, 50);
    }

    @Test
    void eachOutOfRangeSettingHasTypedReadable400AndNextRunStillWorks() throws Exception {
        Map<String,Integer> limits = Map.of("capacity",50,"producers",12,"consumers",12,"itemsPerProducer",50);
        for (var limit : limits.entrySet()) {
            for (int value : new int[]{-1,0,limit.getValue()+1}) {
                JsonNode error = error("{\"" + limit.getKey() + "\":" + value + "}", "InvalidQueueParametersException");
                assertTrue(error.path("error").asText().contains(limit.getKey()));
                if (limit.getKey().equals("capacity") && value == 51) export("blocking-queue-invalid.json", error);
            }
        }
        verify(run("{\"capacity\":1,\"producers\":1,\"consumers\":1,\"itemsPerProducer\":1}"),1,1,1,1);
    }

    @Test
    void malformedAndUnrepresentableBodiesUseSharedFramework400() throws Exception {
        for (String body : new String[]{"{", "[]", "{\"capacity\":{}}", "{\"producers\":true}",
                "{\"consumers\":\"many\"}", "{\"itemsPerProducer\":2147483648}"}) {
            error(body, "BAD_REQUEST");
        }
    }

    @Test
    void committedBrowserRecordingRetainsActualSerializedFifoAndConfiguration() throws Exception {
        Path fixture = Path.of(System.getProperty("basedir"), "../frontend/src/lld/blocking-queue/__fixtures__/recording.json");
        verify(json.readTree(Files.readString(fixture)), 5, 3, 2, 8);
        JsonNode error = json.readTree(Files.readString(fixture.resolveSibling("invalid.json")));
        assertEquals(400,error.path("status").asInt());
        assertEquals("InvalidQueueParametersException",error.path("code").asText());
        assertFalse(error.path("timestamp").asText().isBlank());
    }

    private JsonNode error(String body, String code) throws Exception {
        JsonNode error = json.readTree(mvc.perform(post(URL).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest()).andReturn().getResponse().getContentAsString());
        assertEquals(400,error.path("status").asInt());
        assertEquals(code,error.path("code").asText());
        assertFalse(error.path("error").asText().isBlank());
        assertFalse(error.path("timestamp").asText().isBlank());
        return error;
    }

    private void export(String name,JsonNode result) throws Exception {
        String folder = System.getProperty("recorded.ux.fixtures");
        if (folder == null) return;
        Path path = Path.of(folder); Files.createDirectories(path);
        Files.writeString(path.resolve(name),json.writerWithDefaultPrettyPrinter().writeValueAsString(result));
    }

    private void verify(JsonNode result,int capacity,int producers,int consumers,int perProducer) {
        assertEquals(capacity,result.path("capacity").asInt());
        assertEquals(producers,result.path("producers").asInt());
        assertEquals(consumers,result.path("consumers").asInt());
        assertEquals(perProducer,result.path("itemsPerProducer").asInt());
        assertEquals(producers*perProducer,result.path("totalItems").asInt());
        assertFalse(result.path("runId").asText().isBlank());
        assertFalse(result.path("startedAt").asText().isBlank());
        assertFalse(result.path("finishedAt").asText().isBlank());
        assertTrue(result.path("durationMillis").asLong()>=0);
        assertFalse(result.has("events")); // Actual public DTO uses trace, not the ordering-primitives schema.
        JsonNode trace=result.path("trace"); assertTrue(trace.isArray()); assertFalse(trace.isEmpty());
        Deque<String> fifo=new ArrayDeque<>();
        Set<String> produced=new HashSet<>(),delivered=new HashSet<>(),expected=new HashSet<>();
        Map<String,Integer> counts=new HashMap<>();
        for(int p=1;p<=producers;p++)for(int i=1;i<=perProducer;i++)expected.add("P"+p+"-"+i);
        long previousElapsed=-1; int maximum=0;
        for(int i=0;i<trace.size();i++){
            JsonNode event=trace.get(i);String type=event.path("type").asText(),worker=event.path("threadName").asText();
            assertEquals(i+1,event.path("sequence").asInt());
            assertFalse(event.path("timestamp").asText().isBlank());
            long elapsed=event.path("elapsedNanos").asLong();assertTrue(elapsed>=previousElapsed);previousElapsed=elapsed;
            assertEquals(capacity,event.path("capacity").asInt());counts.merge(type,1,Integer::sum);
            if(type.startsWith("ENQUEUE") || type.equals("QUEUE_FULL"))assertTrue(worker.matches("producer-[1-9][0-9]*"));
            else assertTrue(worker.matches("consumer-[1-9][0-9]*"));
            switch(type){
                case "ENQUEUE_SUCCESS" -> {assertTrue(fifo.size()<capacity);assertTrue(produced.add(event.path("item").asText()));fifo.addLast(event.path("item").asText());}
                case "DEQUEUE_SUCCESS" -> {assertFalse(fifo.isEmpty());assertEquals(fifo.removeFirst(),event.path("item").asText());assertTrue(delivered.add(event.path("item").asText()));}
                case "QUEUE_FULL","ENQUEUE_BLOCKED" -> assertEquals(capacity,fifo.size());
                case "QUEUE_EMPTY","DEQUEUE_BLOCKED" -> {assertTrue(fifo.isEmpty());assertTrue(event.path("item").isNull());}
                case "ENQUEUE_ATTEMPT" -> assertTrue(expected.contains(event.path("item").asText()));
                case "DEQUEUE_ATTEMPT" -> assertTrue(event.path("item").isNull());
                default -> fail("Unknown recorded event: "+type);
            }
            assertEquals(fifo.size(),event.path("queueSize").asInt());
            maximum=Math.max(maximum,fifo.size());
        }
        for(String type:List.of("ENQUEUE_ATTEMPT","ENQUEUE_SUCCESS","DEQUEUE_ATTEMPT","DEQUEUE_SUCCESS"))
            assertEquals(producers*perProducer,counts.getOrDefault(type,0));
        assertEquals(expected,produced);assertEquals(expected,delivered);assertTrue(fifo.isEmpty());
        assertEquals(maximum,result.path("maxObservedSize").asInt());
    }
}
