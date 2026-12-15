package com.lld.notification;

import com.lld.config.DomainException;
import com.lld.notification.channel.*;
import com.lld.notification.model.*;
import com.lld.notification.repository.NotificationRepository;
import com.lld.notification.retry.*;
import com.lld.notification.service.NotificationService;
import org.junit.jupiter.api.Test;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import static org.junit.jupiter.api.Assertions.*;

class NotificationAuditTest {
    private NotificationService service(NotificationChannel channel, int workers, RetryPolicy policy) {
        var repo = new NotificationRepository(); repo.registerRecipient(1,"Alice"); repo.registerRecipient(2,"Bob");
        return new NotificationService(repo, new NotificationChannelFactory(Map.of(ChannelType.EMAIL, channel)),policy,workers);
    }
    private RetryPolicy policy() { return new ExponentialBackoffRetryPolicy(3,Duration.ZERO); }
    private Notification send(NotificationService service, String key, Map<String,String> data) {
        return service.send(1,NotificationType.TRANSACTIONAL,ChannelType.EMAIL,data,key,null);
    }
    private NotificationChannel channel(java.util.function.Consumer<Notification> action) {
        return new NotificationChannel() {
            public ChannelType getType(){ return ChannelType.EMAIL; }
            public void send(Notification n){ action.accept(n); }
        };
    }
    @Test void reusedKeyWithDifferentPayloadIsConflictAndDoesNotEnqueue() {
        var service = service(channel(n -> {}),0,policy());
        var first = send(service,"same",Map.of("message","one"));
        assertThrows(DomainException.class, () -> send(service,"same",Map.of("message","two")));
        assertThrows(DomainException.class, () -> service.send(2,NotificationType.TRANSACTIONAL,ChannelType.EMAIL,Map.of("message","one"),"same",null));
        assertEquals(1,service.pendingQueueSize());
        assertEquals(first.getId(),send(service,"same",Map.of("message","one")).getId());
    }
    @Test void inputAndResponseMutationsCannotChangeStoredDelivery() {
        var service = service(channel(n -> assertEquals("original",n.getTemplateData().get("message"))),0,policy());
        var input = new HashMap<>(Map.of("message","original"));
        var response=send(service,"copy",input);
        input.put("message","changed"); response.setStatus(NotificationStatus.FAILED);
        assertEquals("original",service.getNotification(response.getId()).getTemplateData().get("message"));
        assertEquals(NotificationStatus.PENDING,service.getNotification(response.getId()).getStatus());
        service.drainOnce();
        assertEquals(NotificationStatus.SENT,service.getNotification(response.getId()).getStatus());
    }
    @Test void inspectionAttemptRetainsRetryWork() {
        var failing = new NotificationChannel() {
            public ChannelType getType(){return ChannelType.EMAIL;}
            public void send(Notification n) throws ChannelDeliveryException {throw new ChannelDeliveryException("failure");}
        };
        var service=service(failing,0,policy()); send(service,"retry",Map.of());
        assertEquals(NotificationStatus.RETRYING,service.drainOnce().getStatus());
        assertEquals(1,service.pendingQueueSize(),"one failed inspection must not lose the retry");
    }
    @Test void unexpectedChannelFailureDoesNotKillTheOnlyWorker() throws Exception {
        var done=new CountDownLatch(1); var calls=new AtomicInteger();
        var service=service(channel(n -> { if(calls.incrementAndGet()==1)throw new IllegalStateException("provider bug");done.countDown(); }),1,policy());
        var first=send(service,"bad",Map.of()); var second=send(service,"good",Map.of());
        service.start();
        try {
            assertTrue(done.await(2,TimeUnit.SECONDS),"worker must continue with the next notification");
            assertEquals(NotificationStatus.FAILED,service.getNotification(first.getId()).getStatus());
        } finally { cleanup(service); }
        assertEquals(NotificationStatus.SENT,service.getNotification(second.getId()).getStatus());
    }
    @Test void shutdownInterruptsBackoffAndJoinsOwnedWorkers() throws Exception {
        var entered = new CountDownLatch(1); var calls = new AtomicInteger();
        var channel = new NotificationChannel() {
            public ChannelType getType(){return ChannelType.EMAIL;}
            public void send(Notification n) throws ChannelDeliveryException {calls.incrementAndGet();entered.countDown();throw new ChannelDeliveryException("retry");}
        };
        var service=service(channel,1,new ExponentialBackoffRetryPolicy(3,Duration.ofHours(1),Duration.ofHours(2)));
        send(service,"stop",Map.of()); service.start();
        try {
            assertTrue(entered.await(2,TimeUnit.SECONDS));
            Thread worker=workers(service)[0];
            long until=System.nanoTime()+TimeUnit.SECONDS.toNanos(2);
            while(worker.getState()!=Thread.State.TIMED_WAITING && System.nanoTime()<until)Thread.onSpinWait();
            assertEquals(Thread.State.TIMED_WAITING,worker.getState());
            service.shutdown();
            assertFalse(worker.isAlive(),"shutdown must join its worker rather than merely clear running");
            assertEquals(1,calls.get(),"interrupting backoff must not run remaining attempts");
        } finally { cleanup(service); }
    }
    @Test void exponentialBackoffSaturatesBeforeMultiplicationOverflow() {
        var policy=new ExponentialBackoffRetryPolicy(5,Duration.ofMillis(1L<<62),Duration.ofSeconds(5));
        assertEquals(Duration.ofSeconds(5),policy.backoffFor(2));
    }
    @Test void retryPolicyRejectsInvalidDurations() {
        assertThrows(IllegalArgumentException.class,()->new ExponentialBackoffRetryPolicy(3,Duration.ofMillis(-1)));
        assertThrows(IllegalArgumentException.class,()->new ExponentialBackoffRetryPolicy(3,Duration.ZERO,Duration.ofMillis(-1)));
    }
    @Test void preferencesAndSandboxSnapshotsAreDetached() {
        var service=service(channel(n -> {}),0,policy());
        service.setPreference(1,NotificationType.PROMOTIONAL,ChannelType.EMAIL,false);
        var preference=service.getPreferences(1).get(0);preference.setOptedIn(true);
        assertFalse(service.getPreferences(1).get(0).isOptedIn());
        service.simReset();var result=service.simSendOtp(1);
        ((Notification)result.get("notification")).setStatus(NotificationStatus.FAILED);
        assertEquals(NotificationStatus.SENT, ((Notification)((java.util.List<?>)service.getSimSnapshot().get("notifications")).get(0)).getStatus());
        service.simGetEvents().get(0).getDetails().clear();
        assertFalse(service.simGetEvents().get(0).getDetails().isEmpty());
    }
    @Test void interruptedSimulationDoesNotReturnPartialSuccessOrLeaveOwnedCallers() {
        var service=service(channel(n -> {}),0,policy());
        Thread.currentThread().interrupt();
        try {
            assertThrows(IllegalStateException.class,()->service.simConcurrentDuplicateRace(6));
            assertTrue(Thread.currentThread().isInterrupted());
        } finally { Thread.interrupted(); }
        assertTrue(Thread.getAllStackTraces().keySet().stream()
                .noneMatch(t -> t.isAlive() && t.getName().startsWith("notification-sim-racer-")));
    }
    @Test void restartRetainsInterruptedRetryAndDuplicateNeverAddsAnotherQueueEntry() throws Exception {
        var entered=new CountDownLatch(1);var calls=new AtomicInteger();
        var channel=new NotificationChannel(){
            public ChannelType getType(){return ChannelType.EMAIL;}
            public void send(Notification n)throws ChannelDeliveryException{
                if(calls.incrementAndGet()==1){entered.countDown();throw new ChannelDeliveryException("first");}
            }
        };
        var delays=new AtomicInteger();
        var service=service(channel,1,new RetryPolicy(){
            public boolean shouldRetry(int attempts){return attempts<3;}
            public Duration backoffFor(int attempts){return delays.incrementAndGet()==1?Duration.ofHours(1):Duration.ZERO;}
        });
        var n=send(service,"restart",Map.of());service.start();
        try {
            assertTrue(entered.await(2,TimeUnit.SECONDS));
            long until=System.nanoTime()+TimeUnit.SECONDS.toNanos(2);
            while(workers(service)[0].getState()!=Thread.State.TIMED_WAITING && System.nanoTime()<until)Thread.onSpinWait();
            service.shutdown();
            assertEquals(1,service.pendingQueueSize());
            assertEquals(n.getId(),send(service,"restart",Map.of()).getId());
            assertEquals(1,service.pendingQueueSize());
            service.start();
            until=System.nanoTime()+TimeUnit.SECONDS.toNanos(2);
            while(service.getNotification(n.getId()).getStatus()!=NotificationStatus.SENT && System.nanoTime()<until)Thread.onSpinWait();
            assertEquals(NotificationStatus.SENT,service.getNotification(n.getId()).getStatus());
            assertEquals(2,calls.get());
            assertEquals(2,delays.get(),"resuming a retry consults backoff again before the next attempt");
        } finally {cleanup(service);}
    }
    @Test void cappedPolicyPreservesNanosecondsAndHandlesHugeAttemptCounts() {
        var p=new ExponentialBackoffRetryPolicy(3,Duration.ofNanos(1),Duration.ofNanos(100));
        assertEquals(Duration.ofNanos(2),p.backoffFor(1));
        assertEquals(Duration.ofNanos(100),p.backoffFor(Integer.MAX_VALUE));
    }
    @Test void samePriorityUsesAdmissionIdsWhenWallClockTimestampsTie() {
        var repo=new NotificationRepository(){
            @Override public Notification save(Notification n){
                if(n.getId()==null)n.setCreatedAt(java.time.LocalDateTime.of(2026,1,1,0,0));
                return super.save(n);
            }
        };
        repo.registerRecipient(1,"Alice");
        var channel=channel(n -> {});
        var service=new NotificationService(repo,new NotificationChannelFactory(Map.of(ChannelType.EMAIL,channel)),policy(),0);
        var a=send(service,"a",Map.of());var b=send(service,"b",Map.of());var c=send(service,"c",Map.of());
        assertEquals(List.of(a.getId(),b.getId(),c.getId()),List.of(service.drainOnce().getId(),service.drainOnce().getId(),service.drainOnce().getId()));
    }
    @Test void preferenceChangesOnlyApplyToNewAdmissions() {
        var calls=new AtomicInteger();var service=service(channel(n -> calls.incrementAndGet()),0,policy());
        var first=send(service,"before",Map.of());
        service.setPreference(1,NotificationType.TRANSACTIONAL,ChannelType.EMAIL,false);
        var after=send(service,"after",Map.of());
        assertEquals(NotificationStatus.SUPPRESSED,after.getStatus());
        service.drainOnce();
        assertEquals(NotificationStatus.SENT,service.getNotification(first.getId()).getStatus());
        assertEquals(1,calls.get());
    }
    private static Thread[] workers(NotificationService service) throws Exception {
        var field=NotificationService.class.getDeclaredField("workers");field.setAccessible(true);return (Thread[])field.get(service);
    }
    private static void cleanup(NotificationService service) throws Exception {
        // Own every worker even when proving the old shutdown defect; no daemon-exit reliance.
        service.shutdown();
        for(Thread t:workers(service))t.interrupt();
        for(Thread t:workers(service)){t.join(2000);assertFalse(t.isAlive());}
    }
}
