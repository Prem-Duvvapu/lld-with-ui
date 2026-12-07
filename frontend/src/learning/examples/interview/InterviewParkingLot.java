package com.lld.learning.examples.interview;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.locks.ReentrantLock;

/** Agreed scope: interchangeable bays, one flat fee, immutable receipts, in-memory instance-local state.
 * One private lock covers the entire receipt/capacity invariant, including coherent reads.
 * Checked counters reject exhaustion before publishing state; history has no retention bound.
 * No gate/type matching, clock, payment provider, persistence, authentication or duplicate-vehicle quota.
 */
public final class InterviewParkingLot {
    private final ReentrantLock lock = new ReentrantLock();
    private final int capacity;
    private final long fee;
    private final Map<Long, ParkingTicket> tickets = new HashMap<>();
    private long sequence;
    private int active;
    private int completed;

    public InterviewParkingLot(int capacity, long fee) {
        if (capacity < 0 || fee < 0) throw new IllegalArgumentException("negative configuration");
        this.capacity = capacity;
        this.fee = fee;
    }
    public ParkingTicket enter(String vehicle) {
        if (vehicle == null || vehicle.isBlank()) throw new IllegalArgumentException("vehicle required");
        lock.lock();
        try {
            if (active == capacity) throw new IllegalStateException("lot full");
            long next = Math.incrementExact(sequence); // calculate before publishing
            var ticket = new ParkingTicket(next, vehicle, fee, false);
            tickets.put(next, ticket);
            sequence = next;
            active++;
            return ticket;
        } finally { lock.unlock(); }
    }
    public ParkingTicket preview(long ticketId) {
        lock.lock();
        try {
            ParkingTicket ticket = requireOpen(ticketId);
            return ticket; // immutable: preview cannot change occupancy or finalize
        } finally { lock.unlock(); }
    }
    public ParkingTicket completeExit(long ticketId) {
        lock.lock();
        try {
            ParkingTicket old = requireOpen(ticketId);
            int nextCompleted = Math.incrementExact(completed);
            var closed = new ParkingTicket(old.id(), old.vehicle(), old.fee(), true);
            tickets.put(ticketId, closed);
            active--;
            completed = nextCompleted;
            return closed;
        } finally { lock.unlock(); }
    }
    public ParkingTicket ticket(long ticketId) {
        lock.lock();
        try { return requireTicket(ticketId); }
        finally { lock.unlock(); }
    }
    public ParkingSnapshot snapshot() {
        lock.lock();
        try { return new ParkingSnapshot(capacity, active, completed); }
        finally { lock.unlock(); }
    }
    private ParkingTicket requireTicket(long ticketId) {
        if (ticketId <= 0) throw new IllegalArgumentException("positive ticket id required");
        ParkingTicket ticket = tickets.get(ticketId);
        if (ticket == null) throw new IllegalArgumentException("unknown ticket");
        return ticket;
    }
    private ParkingTicket requireOpen(long ticketId) {
        ParkingTicket ticket = requireTicket(ticketId);
        if (ticket.closed()) throw new IllegalStateException("ticket already closed");
        return ticket;
    }
}
