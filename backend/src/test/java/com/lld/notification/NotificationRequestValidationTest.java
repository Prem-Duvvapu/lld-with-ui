package com.lld.notification;

import com.lld.config.GlobalExceptionHandler;
import com.lld.notification.channel.*;
import com.lld.notification.controller.NotificationController;
import com.lld.notification.model.*;
import com.lld.notification.repository.NotificationRepository;
import com.lld.notification.retry.ExponentialBackoffRetryPolicy;
import com.lld.notification.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import java.time.Duration;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class NotificationRequestValidationTest {
    private MockMvc mvc; private NotificationRepository repository;
    @BeforeEach void setup() {
        repository=new NotificationRepository();repository.registerRecipient(1,"Alice");
        var channel=new NotificationChannel(){public ChannelType getType(){return ChannelType.EMAIL;}public void send(Notification n){}};
        var service=new NotificationService(repository,new NotificationChannelFactory(Map.of(ChannelType.EMAIL,channel)),new ExponentialBackoffRetryPolicy(3,Duration.ZERO),0);
        mvc=MockMvcBuilders.standaloneSetup(new NotificationController(service)).setControllerAdvice(new GlobalExceptionHandler()).build();
    }
    @ParameterizedTest @ValueSource(strings={
        "{}", "{\"recipientId\":null,\"type\":\"OTP\",\"channel\":\"EMAIL\"}",
        "{\"recipientId\":1.5,\"type\":\"OTP\",\"channel\":\"EMAIL\"}",
        "{\"recipientId\":1e30,\"type\":\"OTP\",\"channel\":\"EMAIL\"}",
        "{\"recipientId\":1,\"channel\":\"EMAIL\"}",
        "{\"recipientId\":1,\"type\":\"OTP\"}",
        "{\"recipientId\":1,\"type\":{},\"channel\":\"EMAIL\"}",
        "{\"recipientId\":1,\"type\":\"INVALID\",\"channel\":\"EMAIL\"}",
        "{\"recipientId\":1,\"type\":\"OTP\",\"channel\":\"EMAIL\",\"priority\":3}",
        "{\"recipientId\":1,\"type\":\"OTP\",\"channel\":\"EMAIL\",\"templateData\":[]}",
        "{\"recipientId\":1,\"type\":\"OTP\",\"channel\":\"EMAIL\",\"templateData\":{\"message\":{}}}",
        "{\"recipientId\":1,\"type\":\"OTP\",\"channel\":\"EMAIL\",\"templateData\":{\"message\":null}}"
    })
    void invalidSendIsTyped400AndDoesNotCreateANotification(String body) throws Exception {
        mvc.perform(post("/api/notification/notifications").contentType("application/json").content(body))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.status").value(400)).andExpect(jsonPath("$.error").isNotEmpty());
        assertTrue(repository.findAll().isEmpty());
    }
    @ParameterizedTest @ValueSource(strings={
        "{}", "{\"type\":\"OTP\",\"channel\":\"EMAIL\"}",
        "{\"type\":\"OTP\",\"channel\":\"EMAIL\",\"optedIn\":\"false\"}",
        "{\"type\":\"OTP\",\"channel\":\"EMAIL\",\"optedIn\":1}",
        "{\"type\":\"OTP\",\"channel\":\"EMAIL\",\"optedIn\":null}"
    })
    void invalidPreferenceCannotSilentlyOptAUserOut(String body) throws Exception {
        mvc.perform(put("/api/notification/preferences/1").contentType("application/json").content(body))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.status").value(400));
        assertTrue(repository.getPreferences(1).isEmpty());
    }
}
