package com.lld.uber.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT)
public class DriverAlreadyAssignedException extends UberException {
    public DriverAlreadyAssignedException(String message) {
        super(message);
    }
}
