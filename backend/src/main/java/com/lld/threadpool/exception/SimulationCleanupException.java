package com.lld.threadpool.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT)
public class SimulationCleanupException extends ThreadPoolException {
    public SimulationCleanupException(String message) { super(message); }
}
