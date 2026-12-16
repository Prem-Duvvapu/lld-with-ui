package com.lld.notification.retry;

import org.springframework.stereotype.Component;

import java.time.Duration;

/**
 * Real exponential backoff: {@code backoffFor(attemptCount) = baseDelay * 2^attemptCount},
 * capped at {@code maxDelay} — not a fixed retry count with a flat delay. {@code shouldRetry}
 * allows up to {@code maxAttempts} total attempts (so with {@code maxAttempts = 3}, attempts 1
 * and 2 may retry; attempt 3 exhausts the budget and the notification moves to {@code FAILED}).
 */
@Component
public class ExponentialBackoffRetryPolicy implements RetryPolicy {
    private static final Duration DEFAULT_MAX_DELAY = Duration.ofSeconds(5);

    private final int maxAttempts;
    private final Duration baseDelay;
    private final Duration maxDelay;

    /** Spring-wired default: 3 attempts, 300ms base delay — small enough that a demo retry
     * sequence waits 600ms then 1200ms before attempts 2 and 3, plus delivery time. */
    public ExponentialBackoffRetryPolicy() {
        this(3, Duration.ofMillis(300));
    }

    public ExponentialBackoffRetryPolicy(int maxAttempts, Duration baseDelay) {
        this(maxAttempts, baseDelay, DEFAULT_MAX_DELAY);
    }

    public ExponentialBackoffRetryPolicy(int maxAttempts, Duration baseDelay, Duration maxDelay) {
        if (maxAttempts < 1) {
            throw new IllegalArgumentException("maxAttempts must be >= 1");
        }
        if (baseDelay == null || maxDelay == null || baseDelay.isNegative() || maxDelay.isNegative())
            throw new IllegalArgumentException("Retry delays must be non-null and non-negative");
        this.maxAttempts = maxAttempts;
        this.baseDelay = baseDelay;
        this.maxDelay = maxDelay;
    }

    @Override
    public boolean shouldRetry(int attemptCount) {
        return attemptCount < maxAttempts;
    }

    @Override
    public Duration backoffFor(int attemptCount) {
        if (attemptCount < 0) {
            throw new IllegalArgumentException("attemptCount must be >= 0");
        }
        if (baseDelay.isZero() || maxDelay.isZero()) return Duration.ZERO;
        Duration delay = baseDelay;
        for (int i = 0; i < attemptCount && delay.compareTo(maxDelay) < 0; i++) {
            try { delay = delay.multipliedBy(2); }
            catch (ArithmeticException error) { return maxDelay; }
        }
        return delay.compareTo(maxDelay) > 0 ? maxDelay : delay;
    }

    public int getMaxAttempts() {
        return maxAttempts;
    }
}
