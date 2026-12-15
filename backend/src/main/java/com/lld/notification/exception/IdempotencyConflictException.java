package com.lld.notification.exception;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;
@ResponseStatus(HttpStatus.CONFLICT)
public class IdempotencyConflictException extends NotificationException {
    public IdempotencyConflictException(String message) { super(message); }
}
