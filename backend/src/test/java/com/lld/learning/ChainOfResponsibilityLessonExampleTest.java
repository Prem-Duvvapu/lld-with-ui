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

/** Compiles exact displayed sources and an independent external client; starts no server. */
class ChainOfResponsibilityLessonExampleTest {
    private static final Path EXAMPLES = Path.of("..", "frontend", "src", "learning", "examples");
    private static final ObjectMapper JSON = new ObjectMapper();
    @TempDir static Path classes;
    @TempDir Path scratch;
    private static URLClassLoader loader;
    private static Class<?> client;

    @BeforeAll static void compileExactSourcesAndExternalClient() throws Exception {
        var args = new ArrayList<>(List.of("--release", "17", "-d", classes.toString()));
        for (String type : List.of("ChainDemo","Decision","FragileGate","Gate","Parcel","PrepaidGate","WeightGate")) args.add(EXAMPLES.resolve("chain/" + type + ".java").toString());
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null, args.toArray(String[]::new)));
        Path source = classes.resolve("ChainOfResponsibilityClient.java");
        Files.writeString(source, CLIENT);
        assertEquals(0, ToolProvider.getSystemJavaCompiler().run(null, null, null,
                "--release", "17", "-classpath", classes.toString(), "-d", classes.toString(), source.toString()));
        loader = new URLClassLoader(new java.net.URL[]{classes.toUri().toURL()});
        client = loader.loadClass("ChainOfResponsibilityClient");
    }
    @AfterAll static void closeLoader() throws Exception { if (loader != null) loader.close(); }
    @Test void independentInputAndArithmeticBoundaries() throws Exception { client.getMethod("boundaries").invoke(null); }
    @Test void independentOwnershipAndStateContract() throws Exception { client.getMethod("ownership").invoke(null); }
    @Test void independentPredictionAndFailureRecovery() throws Exception { client.getMethod("prediction").invoke(null); }

    @Test void exactOutputPreservesSpacesAndNormalizesOnlyLineEndings() throws Exception {
        var process = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "java").toString(),
                "-cp", classes.toString(), "com.lld.learning.examples.chain.ChainDemo").redirectErrorStream(true).start();
        try {
            assertTrue(process.waitFor(10, TimeUnit.SECONDS));
            String actual = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            assertEquals(0, process.exitValue(), actual);
            assertEquals(Files.readString(EXAMPLES.resolve("chain-of-responsibility-output.txt")).replace("\r\n", "\n"), actual.replace("\r\n", "\n"));
        } finally { if (process.isAlive()) process.destroyForcibly(); }
    }
    @Test void everyFixtureLabelTypeAndNamedScalarIsReplayedFromRealCalls() throws Exception {
        JsonNode actual = JSON.valueToTree(client.getMethod("replay").invoke(null));
        JsonNode recorded = JSON.readTree(EXAMPLES.resolve("chain-of-responsibility-snapshots.json").toFile());
        assertEquals(5, recorded.size());
        assertEquals(recorded.size(), actual.size());
        for (int step = 0; step < recorded.size(); step++) {
            var items = recorded.get(step).get("items");
            assertEquals(items.size(), actual.get(step).size());
            assertFalse(recorded.get(step).get("title").asText().isBlank());
            assertFalse(recorded.get(step).get("explanation").asText().isBlank());
            for (int n = 0; n < items.size(); n++) {
                JsonNode item = items.get(n), values = actual.get(step).get(n);
                assertEquals(values.get("label"), item.get("label"));
                assertEquals(values.get("typeLabel"), item.get("typeLabel"));
                assertEquals(values.size() - 2, item.get("fields").size());
                var names = new java.util.HashSet<String>();
                for (var field : item.get("fields")) {
                    assertTrue(field.get("value").isValueNode());
                    String name = field.get("name").asText();
                    assertTrue(names.add(name));
                    assertTrue(values.has(name), name);
                    assertEquals(values.get(name), field.get("value"));
                }
            }
        }
    }
    @ParameterizedTest @ValueSource(strings = {"void bypass(Gate g) { g.next = null; }","void bypass(Parcel p) { p.grams = 0; }","void bypass(WeightGate w, Parcel p) { w.rejection(p); }"})
    void externalClientCannotBypassPrivateState(String member) throws Exception {
        Path probe = scratch.resolve("FacadeProbe.java");
        Files.writeString(probe, "import com.lld.learning.examples.chain.*; public class FacadeProbe { " + member + " }");
        var compiler = ToolProvider.getSystemJavaCompiler();
        var diagnostics = new DiagnosticCollector<JavaFileObject>();
        try (var files = compiler.getStandardFileManager(diagnostics, Locale.ROOT, StandardCharsets.UTF_8)) {
            assertFalse(compiler.getTask(null, files, diagnostics,
                    List.of("--release", "17", "-classpath", classes.toString(), "-d", scratch.toString()),
                    null, files.getJavaFileObjects(probe)).call());
            assertTrue(diagnostics.getDiagnostics().stream().anyMatch(d -> d.getKind() == Diagnostic.Kind.ERROR
                    && (d.getMessage(Locale.ROOT).contains("private access") || d.getMessage(Locale.ROOT).contains("cannot be accessed") || d.getMessage(Locale.ROOT).contains("protected access"))), diagnostics.getDiagnostics().toString());
        }
    }

    @Test void actualCouponHandlersStopInFactoryOrder() {
        var seen = new ArrayList<String>();
        var min = new com.lld.coupon.chain.MinCartValueHandler() {
            @Override protected java.util.Optional<String> evaluate(com.lld.coupon.model.Coupon c, com.lld.coupon.model.CartContext cart) { seen.add("min"); return super.evaluate(c,cart); }
        };
        var category = new com.lld.coupon.chain.CategoryRestrictionHandler() {
            @Override protected java.util.Optional<String> evaluate(com.lld.coupon.model.Coupon c, com.lld.coupon.model.CartContext cart) { seen.add("category"); return super.evaluate(c,cart); }
        };
        var first = new com.lld.coupon.chain.FirstOrderOnlyHandler() {
            @Override protected java.util.Optional<String> evaluate(com.lld.coupon.model.Coupon c, com.lld.coupon.model.CartContext cart) { seen.add("first"); return super.evaluate(c,cart); }
        };
        var factory = new com.lld.coupon.chain.EligibilityChainFactory(min,category,first);
        var c = new com.lld.coupon.model.Coupon("RULES",com.lld.coupon.model.DiscountType.FLAT_OFF,7,50,"books",true,5,null);
        var cart = new com.lld.coupon.model.CartContext(10,1,"food",false);
        assertTrue(factory.run(c,cart).getRejectionReason().contains("minimum")); assertEquals(List.of("min"),seen);
        seen.clear();cart.setCartTotal(50);
        assertTrue(factory.run(c,cart).getRejectionReason().contains("category"));assertEquals(List.of("min","category"),seen);
        seen.clear();cart.setCategory("BOOKS");
        assertTrue(factory.run(c,cart).getRejectionReason().contains("first order"));assertEquals(List.of("min","category","first"),seen);
        seen.clear();cart.setFirstOrder(true); assertTrue(factory.run(c,cart).isEligible());assertEquals(List.of("min","category","first"),seen);
        assertEquals(0,c.getCurrentRedemptions());
    }
    @Test void actualCouponServiceRunsEligibilityBeforeRedemptionAndDiscount() {
        var repo = new com.lld.coupon.repository.CouponRepository();
        var chain = org.mockito.Mockito.spy(new com.lld.coupon.chain.EligibilityChainFactory(new com.lld.coupon.chain.MinCartValueHandler(),new com.lld.coupon.chain.CategoryRestrictionHandler(),new com.lld.coupon.chain.FirstOrderOnlyHandler()));
        var flat = org.mockito.Mockito.spy(new com.lld.coupon.strategy.FlatOffStrategy());
        var strategies = org.mockito.Mockito.spy(new com.lld.coupon.strategy.DiscountStrategyFactory(new com.lld.coupon.strategy.PercentageOffStrategy(),flat,new com.lld.coupon.strategy.BogoStrategy()));
        var service = new com.lld.coupon.service.CouponService(repo,chain,strategies);
        var c = service.createCoupon("CHECK",com.lld.coupon.model.DiscountType.FLAT_OFF,7,50,"books",true,3,null);
        var cart = new com.lld.coupon.model.CartContext(10,2,"food",false);
        assertThrows(com.lld.coupon.exception.IneligibleCartException.class, () -> service.apply("CHECK",cart));
        assertEquals(0,c.getCurrentRedemptions()); assertEquals(10,cart.getCartTotal()); assertEquals("food",cart.getCategory()); assertFalse(cart.isFirstOrder());assertEquals(2,cart.getItemCount());
        org.mockito.Mockito.verifyNoInteractions(strategies,flat);
        cart.setCartTotal(50); assertThrows(com.lld.coupon.exception.IneligibleCartException.class, () -> service.apply("CHECK",cart));
        cart.setCategory("books"); assertThrows(com.lld.coupon.exception.IneligibleCartException.class, () -> service.apply("CHECK",cart));
        assertEquals(0,c.getCurrentRedemptions());org.mockito.Mockito.verifyNoInteractions(strategies,flat);
        cart.setFirstOrder(true);var result=service.apply("CHECK",cart);
        assertEquals(43,result.getDiscountedTotal());assertEquals(1,c.getCurrentRedemptions());assertEquals(50,cart.getCartTotal());
        var order=org.mockito.Mockito.inOrder(chain,strategies,flat);
        order.verify(chain,org.mockito.Mockito.times(4)).run(c,cart);
        order.verify(strategies).forType(com.lld.coupon.model.DiscountType.FLAT_OFF);order.verify(flat).apply(cart,7);
        service.createCoupon("OLD",com.lld.coupon.model.DiscountType.FLAT_OFF,7,0,null,false,3,0L);
        org.mockito.Mockito.clearInvocations(chain,strategies,flat);
        assertThrows(com.lld.coupon.exception.CouponExpiredException.class, () -> service.apply("OLD",cart));org.mockito.Mockito.verifyNoInteractions(chain,strategies,flat);
    }

    private static final String CLIENT = """
import com.lld.learning.examples.chain.*;
import java.util.*;
public class ChainOfResponsibilityClient {

        static void check(boolean value) { if (!value) throw new AssertionError("independent contract failed"); }
        static <T extends Throwable> String reject(Class<T> kind, Runnable call) {
            try { call.run(); } catch (Throwable e) { if (!kind.isInstance(e)) throw new AssertionError(e); return e.getMessage(); }
            throw new AssertionError("expected " + kind.getSimpleName());
        }
        static Map<String,Object> item(String label, String type, Object... fields) {
            var value = new LinkedHashMap<String,Object>(); value.put("label",label); value.put("typeLabel",type);
            for (int i=0;i<fields.length;i+=2) value.put((String)fields[i],fields[i+1]); return value;
        }

        static Gate chain() { return new WeightGate(1000,new FragileGate(new PrepaidGate(null))); }
        public static void boundaries() {
            for(int bad:new int[]{Integer.MIN_VALUE,-1,0}) {
                reject(IllegalArgumentException.class, () -> new Parcel(bad,false,true));
                reject(IllegalArgumentException.class, () -> new WeightGate(bad,null));
            }
            check(new WeightGate(Integer.MAX_VALUE,null).check(new Parcel(Integer.MAX_VALUE,true,false)).accepted());
            check(!chain().check(new Parcel(Integer.MAX_VALUE,true,false)).accepted());
            check(new WeightGate(1,null).check(new Parcel(1,true,false)).accepted());
            check(!new WeightGate(1,null).check(new Parcel(2,false,true)).accepted());
            for(int grams:new int[]{1,499,500,501,999,1000,1001,Integer.MAX_VALUE}) for(boolean fragile:new boolean[]{false,true}) for(boolean prepaid:new boolean[]{false,true}) {
                var p=new Parcel(grams,fragile,prepaid);var result=chain().check(p);
                String reason=grams>1000?"too heavy":fragile&&grams>500?"fragile exceeds 500g":!prepaid?"prepayment required":null;
                check(result.accepted()==(reason==null) && Objects.equals(result.reason(),reason));
                check(result.equals(ChainDemo.plain(p)));
                check(result.visited().equals(grams>1000?List.of("weight"):fragile&&grams>500?List.of("weight","fragile"):List.of("weight","fragile","prepaid")));
            }
            reject(NullPointerException.class, () -> chain().check(null));
            reject(IllegalArgumentException.class, () -> new Decision(true,"bad",List.of()));
            reject(IllegalArgumentException.class, () -> new Decision(false,null,List.of()));
            reject(IllegalArgumentException.class, () -> new Decision(false," ",List.of()));
            reject(NullPointerException.class, () -> new Decision(true,null,null));
        }
        public static void ownership() {
            var names=new ArrayList<>(List.of("before"));var saved=new Decision(true,null,names);names.add("after");
            check(saved.visited().equals(List.of("before")));
            reject(UnsupportedOperationException.class, () -> saved.visited().add("oops"));
            var c=chain();var first=c.check(new Parcel(500,true,true));var second=c.check(new Parcel(1001,false,true));
            check(first.accepted() && first.visited().equals(List.of("weight","fragile","prepaid")));
            check(!second.accepted() && second.visited().equals(List.of("weight")));
            final int[] calls={0}; Gate extension=new Gate("extension",new PrepaidGate(null)) {
                protected String rejection(Parcel p){calls[0]++;return p.grams()==42?"reserved weight":null;}
            };
            Gate outer=new WeightGate(1000,extension);
            check(!outer.check(new Parcel(1001,false,true)).accepted() && calls[0]==0);
            check(outer.check(new Parcel(42,false,true)).visited().equals(List.of("weight","extension")) && calls[0]==1);
            check(outer.check(new Parcel(43,false,true)).accepted() && calls[0]==2);
            reject(NullPointerException.class, () -> outer.check(null));check(calls[0]==2);
            var failure=new IllegalStateException("policy failure");Gate broken=new Gate("broken",null) {protected String rejection(Parcel p){throw failure;}};
            try{broken.check(new Parcel(1,false,true));throw new AssertionError();}catch(IllegalStateException e){check(e==failure);}
        }
        public static void prediction() {
            var result=chain().check(new Parcel(700,true,false));
            check(!result.accepted() && result.reason().equals("fragile exceeds 500g") && result.visited().equals(List.of("weight","fragile")));
        }
        static Map<String,Object> result(String label,Decision d) {
            return item(label,"Decision","accepted",d.accepted(),"reason",d.reason(),"visited",String.join(" → ",d.visited()));
        }
        public static List<List<Map<String,Object>>> replay() {
            Gate c=chain(); return List.of(
                List.of(result("plain",ChainDemo.plain(new Parcel(1200,true,false)))),
                List.of(result("result",c.check(new Parcel(1200,true,false)))),
                List.of(result("result",c.check(new Parcel(700,true,false)))),
                List.of(result("result",c.check(new Parcel(500,true,false)))),
                List.of(result("result",c.check(new Parcel(500,true,true)))));
        }

}
        """;
}
