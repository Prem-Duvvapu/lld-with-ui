package com.lld.notification.dto;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import jakarta.validation.constraints.*;
public record PreferenceRequest(@NotBlank String type, @NotBlank String channel,
        @NotNull @JsonDeserialize(using=JsonInputs.OptedIn.class) Boolean optedIn) {}
