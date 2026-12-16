package com.lld.notification.controller;

import com.lld.notification.model.ChannelType;
import com.lld.notification.model.Notification;
import com.lld.notification.model.NotificationType;
import com.lld.notification.model.Priority;
import com.lld.notification.model.SimEvent;
import com.lld.notification.model.UserPreference;
import com.lld.notification.service.NotificationService;
import com.lld.notification.dto.SendNotificationRequest;
import com.lld.notification.dto.PreferenceRequest;
import jakarta.validation.Valid;
import java.util.Locale;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notification")
@CrossOrigin(origins = "*")
public class NotificationController {
    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @PostMapping("/notifications")
    public ResponseEntity<Notification> send(@Valid @RequestBody SendNotificationRequest request) {
        NotificationType type = NotificationType.valueOf(request.type().toUpperCase(Locale.ROOT));
        ChannelType channel = ChannelType.valueOf(request.channel().toUpperCase(Locale.ROOT));
        Priority priority = request.priority() == null ? null : Priority.valueOf(request.priority().toUpperCase(Locale.ROOT));
        return ResponseEntity.ok(service.send(request.recipientId(), type, channel,
                request.templateData(), request.idempotencyKey(), priority));
    }

    @GetMapping("/notifications")
    public ResponseEntity<List<Notification>> getAll(@RequestParam(required = false) Long recipientId) {
        return ResponseEntity.ok(service.getAllNotifications(recipientId));
    }

    @GetMapping("/notifications/{id}")
    public ResponseEntity<Notification> getOne(@PathVariable long id) {
        return ResponseEntity.ok(service.getNotification(id));
    }

    @PutMapping("/preferences/{userId}")
    public ResponseEntity<Map<String, String>> setPreference(@PathVariable long userId, @Valid @RequestBody PreferenceRequest request) {
        service.setPreference(userId, NotificationType.valueOf(request.type().toUpperCase(Locale.ROOT)),
                ChannelType.valueOf(request.channel().toUpperCase(Locale.ROOT)), request.optedIn());
        return ResponseEntity.ok(Map.of("status", "ok"));
    }

    @GetMapping("/preferences/{userId}")
    public ResponseEntity<List<UserPreference>> getPreferences(@PathVariable long userId) {
        return ResponseEntity.ok(service.getPreferences(userId));
    }

    @GetMapping("/recipients")
    public ResponseEntity<Map<Long, String>> getRecipients() {
        return ResponseEntity.ok(service.getRecipients());
    }

    // --- ISOLATED SIMULATION ENDPOINTS ---

    @PostMapping("/sim/reset")
    public ResponseEntity<Map<String, Object>> simReset() {
        return ResponseEntity.ok(service.simReset());
    }

    @PostMapping("/sim/send-otp")
    public ResponseEntity<Map<String, Object>> simSendOtp(@RequestParam(defaultValue = "1") int step) {
        return ResponseEntity.ok(service.simSendOtp(step));
    }

    @PostMapping("/sim/send-promo-opted-out")
    public ResponseEntity<Map<String, Object>> simSendPromoToOptedOutUser(@RequestParam(defaultValue = "2") int step) {
        return ResponseEntity.ok(service.simSendPromoToOptedOutUser(step));
    }

    @PostMapping("/sim/send-forced-failure")
    public ResponseEntity<Map<String, Object>> simSendWithForcedFailure(@RequestParam(defaultValue = "3") int step) {
        return ResponseEntity.ok(service.simSendWithForcedFailure(step));
    }

    @PostMapping("/sim/retry-outcome")
    public ResponseEntity<Map<String, Object>> simRetryOutcome(@RequestParam(defaultValue = "4") int step) {
        return ResponseEntity.ok(service.simRetryOutcome(step));
    }

    @PostMapping("/sim/send-duplicate")
    public ResponseEntity<Map<String, Object>> simSendDuplicate(@RequestParam(defaultValue = "5") int step) {
        return ResponseEntity.ok(service.simSendDuplicate(step));
    }

    @PostMapping("/sim/concurrent-duplicate-race")
    public ResponseEntity<Map<String, Object>> simConcurrentDuplicateRace(@RequestParam(defaultValue = "6") int step) {
        return ResponseEntity.ok(service.simConcurrentDuplicateRace(step));
    }

    @GetMapping("/sim/events")
    public ResponseEntity<List<SimEvent>> simGetEvents() {
        return ResponseEntity.ok(service.simGetEvents());
    }

    @GetMapping("/sim/snapshot")
    public ResponseEntity<Map<String, Object>> simGetSnapshot() {
        return ResponseEntity.ok(service.getSimSnapshot());
    }
}
