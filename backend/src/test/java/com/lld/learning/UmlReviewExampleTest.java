package com.lld.learning;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaFileObject;
import javax.tools.ToolProvider;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

/** Compiles the displayed Java separately, then compiles an independent public client. */
class UmlReviewExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactCanonicalJavaAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("Member", "ReservationState", "Outcome", "Reservation", "ReservationClient", "UmlReviewDemo"))
            args.add(EXAMPLES.resolve("umlreview/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("ExternalUmlClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("ExternalUmlClient");
    }

    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void allFourSourceStatesAndAllCommandsMatchIndependentTransitionTable() throws Exception { client.getMethod("matrix").invoke(null); }
    @Test void attendeeBoundsAndSourceBeforeInputPriorityPreserveEveryStoredValue() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void retainedIdentitySnapshotOutcomesAndSharedClientsDoNotInventAuthorization() throws Exception { client.getMethod("identityAndSnapshots").invoke(null); }
    @Test void constructionErrorsAreExceptionsOutsideTheCommandTrace() throws Exception { client.getMethod("construction").invoke(null); }

    @Test void exactMainOutputMatchesPortableFixture() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.umlreview.UmlReviewDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8).replace("\r\n", "\n");
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("umlreview-output.txt")).replace("\r\n", "\n"), actual);
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }

    @Test void everyRecordedScalarAndObservationMatchesIndependentReplay() throws Exception {
        var json = new ObjectMapper();
        JsonNode actual = json.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode fixture = json.readTree(EXAMPLES.resolve("umlreview-snapshots.json").toFile());
        assertEquals(6, fixture.size());
        assertEquals(fixture.size(), actual.size());
        for (int step = 0; step < fixture.size(); step++) {
            JsonNode recorded = fixture.get(step), values = actual.get(step);
            assertEquals(values.get("title"), recorded.get("title"));
            assertFalse(recorded.get("explanation").asText().isBlank());
            assertEquals(2, recorded.get("items").size());
            for (int itemIndex = 0; itemIndex < 2; itemIndex++) {
                JsonNode item = recorded.get("items").get(itemIndex), observed = values.get("items").get(itemIndex);
                assertEquals(observed.get("label"), item.get("label"));
                assertEquals(observed.get("typeLabel"), item.get("typeLabel"));
                assertEquals(observed.size() - 2, item.get("fields").size());
                var names = new java.util.HashSet<String>();
                for (JsonNode field : item.get("fields")) {
                    String name = field.get("name").asText();
                    assertTrue(names.add(name));
                    assertTrue(field.get("value").isValueNode());
                    assertTrue(observed.has(name));
                    assertEquals(observed.get(name), field.get("value"), "step " + step + ": " + name);
                }
            }
        }
    }

    @ParameterizedTest @ValueSource(strings = {
            "void bypass(Reservation r) { r.state = ReservationState.APPROVED; }",
            "void bypass(Reservation r) { r.attendees = 99; }",
            "void bypass(Reservation r, Member m) { r.member = m; }",
            "void bypass(Member m) { m.id = \"changed\"; }",
            "void bypass(Outcome o) { o.accepted = true; }"
    })
    void independentClientsCannotWriteHiddenAggregateOrRecordState(String member) throws Exception {
        Path source = scratch.resolve("UmlBoundaryProbe.java");
        Files.writeString(source, "import com.lld.learning.examples.umlreview.*; public class UmlBoundaryProbe { " + member + " }");
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        var compiler = ToolProvider.getSystemJavaCompiler();
        try (var manager = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, manager, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, manager.getJavaFileObjects(source)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && d.getMessage(Locale.ROOT).contains("private access")), diagnostics.getDiagnostics().toString());
        }
    }

    private static final String CLIENT = """
        import com.lld.learning.examples.umlreview.*;
        import java.util.*;
        public class ExternalUmlClient {
            static void check(boolean condition) { if (!condition) throw new AssertionError(); }
            record Saved(Member member, String room, ReservationState state, int attendees, boolean complete) { }
            static Saved saved(Reservation r) { return new Saved(r.member(),r.roomId(),r.state(),r.attendees(),r.isComplete()); }
            static Reservation at(ReservationState state) {
                var r=new Reservation(new Member("independent"));
                if (state!=ReservationState.DRAFT) check(r.request(3).accepted());
                if (state==ReservationState.APPROVED) check(r.approve().accepted());
                if (state==ReservationState.CANCELLED) check(r.cancel().accepted());
                check(r.state()==state); return r;
            }
            static void result(Outcome result, boolean accepted, ReservationState state, String reason) {
                check(result.accepted()==accepted && result.state()==state && Objects.equals(result.rejection(),reason));
            }
            public static void matrix() {
                for (ReservationState state:ReservationState.values()) {
                    for (String command:List.of("request","approve","cancel")) {
                        var r=at(state); var before=saved(r);
                        boolean accept=switch(command) {
                            case "request" -> state==ReservationState.DRAFT;
                            case "approve" -> state==ReservationState.REQUESTED;
                            default -> state==ReservationState.REQUESTED || state==ReservationState.APPROVED;
                        };
                        var next=accept ? switch(command) {
                            case "request" -> ReservationState.REQUESTED;
                            case "approve" -> ReservationState.APPROVED;
                            default -> ReservationState.CANCELLED;
                        } : state;
                        String reason=accept ? null : switch(command) {
                            case "request" -> "Request requires DRAFT";
                            case "approve" -> "Approve requires REQUESTED";
                            default -> "Cancel requires REQUESTED or APPROVED";
                        };
                        Outcome outcome=switch(command) {
                            case "request" -> r.request(2);
                            case "approve" -> r.approve();
                            default -> r.cancel();
                        };
                        result(outcome,accept,next,reason);
                        check(r.state()==next && r.isComplete()==(next==ReservationState.CANCELLED));
                        if (!accept) check(saved(r).equals(before));
                        else check(r.member()==before.member() && r.roomId().equals(before.room())
                            && r.attendees()==(command.equals("request") ? 2 : before.attendees()));
                    }
                }
            }
            public static void boundaries() {
                for(int n:new int[]{Integer.MIN_VALUE,-1,0,5,Integer.MAX_VALUE}) {
                    var r=at(ReservationState.DRAFT); var before=saved(r);
                    result(r.request(n),false,ReservationState.DRAFT,"Attendees must be 1..4");
                    check(saved(r).equals(before));
                    result(r.request(4),true,ReservationState.REQUESTED,null); check(r.attendees()==4);
                }
                for(int n:new int[]{1,2,3,4}) {
                    var r=at(ReservationState.DRAFT); check(r.request(n).accepted()); check(r.attendees()==n);
                }
                for(var state:List.of(ReservationState.REQUESTED,ReservationState.APPROVED,ReservationState.CANCELLED))
                    for(int n:new int[]{Integer.MIN_VALUE,0,1,4,5,Integer.MAX_VALUE}) {
                        var r=at(state); var before=saved(r);
                        result(r.request(n),false,state,"Request requires DRAFT"); check(saved(r).equals(before));
                    }
                var cancelled=at(ReservationState.CANCELLED); var before=saved(cancelled);
                for(int i=0;i<3;i++) {
                    result(cancelled.approve(),false,ReservationState.CANCELLED,"Approve requires REQUESTED");
                    result(cancelled.cancel(),false,ReservationState.CANCELLED,"Cancel requires REQUESTED or APPROVED");
                    check(saved(cancelled).equals(before));
                }
            }
            public static void identityAndSnapshots() {
                var member=new Member(" shared identity ");
                var first=new Reservation(member); var second=new Reservation(member);
                var a=new ReservationClient(first); var b=new ReservationClient(first);
                check(first.member()==member && second.member()==member && member.id().equals(" shared identity "));
                Outcome requested=a.request(1); check(b.approve().accepted());
                result(requested,true,ReservationState.REQUESTED,null);
                check(first.state()==ReservationState.APPROVED && !first.isComplete());
                check(second.state()==ReservationState.DRAFT && second.attendees()==0);
                check(second.request(4).accepted() && second.approve().accepted());
                check(first.roomId().equals(second.roomId())); // No room-wide exclusion claim.
                check(a.cancel().accepted() && first.isComplete());
                check(second.state()==ReservationState.APPROVED && !second.isComplete());
                result(requested,true,ReservationState.REQUESTED,null);
                // Roles have no credentials in this API; both clients can invoke all commands.
            }
            static void throwsType(Class<? extends Throwable> type, String message, Runnable call) {
                try { call.run(); } catch(Throwable e) { check(type.isInstance(e) && message.equals(e.getMessage())); return; }
                throw new AssertionError("expected construction exception");
            }
            public static void construction() {
                for(String id:Arrays.asList(null,""," ","\\t\\n"))
                    throwsType(IllegalArgumentException.class,"member id required",()->new Member(id));
                throwsType(NullPointerException.class,"member required",()->new Reservation(null));
                throwsType(NullPointerException.class,"reservation required",()->new ReservationClient(null));
                var arbitrary=new Outcome(true,null,"contradictory");
                check(arbitrary.state()==null && arbitrary.accepted()); // Public record is not a validation boundary.
            }
            static Map<String,Object> item(String label,String type,Object... pairs) {
                var item=new LinkedHashMap<String,Object>(); item.put("label",label); item.put("typeLabel",type);
                for(int i=0;i<pairs.length;i+=2) item.put((String)pairs[i],pairs[i+1]); return item;
            }
            static Map<String,Object> observation(String title,Reservation r,Outcome result) {
                return Map.of("title",title,"items",List.of(
                    item("reservation","Reservation","memberId",r.member().id(),"roomId",r.roomId(),"state",r.state().name(),"attendees",r.attendees(),"complete",r.isComplete()),
                    item("returned outcome","Outcome observation","accepted",result==null ? null : result.accepted(),"rejection",result==null ? null : result.rejection())));
            }
            public static List<Map<String,Object>> replay() {
                var r=new Reservation(new Member("M1")); var c=new ReservationClient(r);
                var observations=new ArrayList<Map<String,Object>>();
                observations.add(observation("initial",r,null));
                observations.add(observation("request(0)",r,c.request(0)));
                observations.add(observation("request(2)",r,c.request(2)));
                observations.add(observation("approve()",r,c.approve()));
                observations.add(observation("cancel()",r,c.cancel()));
                observations.add(observation("approve() after cancel",r,c.approve()));
                return observations;
            }
        }
        """;
}
