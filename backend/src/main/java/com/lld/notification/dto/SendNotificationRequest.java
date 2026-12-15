package com.lld.notification.dto;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import jakarta.validation.constraints.*;
import java.util.Map;
public record SendNotificationRequest(
        @NotNull @Positive @JsonDeserialize(using=JsonInputs.RecipientId.class) Long recipientId,
        @NotBlank String type, @NotBlank String channel,
        Map<@NotBlank String, @NotNull String> templateData,
        String idempotencyKey, String priority) {}
