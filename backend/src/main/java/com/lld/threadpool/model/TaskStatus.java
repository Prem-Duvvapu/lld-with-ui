package com.lld.threadpool.model;

/** Lifecycle of one submitted {@link PoolTask}. */
public enum TaskStatus {
    QUEUED,
    RUNNING,
    /** Execution ended, normally or exceptionally; this does not assert task success. */
    COMPLETED,
    REJECTED
}
