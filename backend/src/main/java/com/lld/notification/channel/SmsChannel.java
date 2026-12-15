package com.lld.notification.channel;

import com.lld.notification.model.ChannelType;
import com.lld.notification.model.Notification;
import org.springframework.stereotype.Component;

import java.util.Random;

/** Simulated SMS delivery — see {@link EmailChannel} for the injectable-failure-rate idiom. */
@Component
public class SmsChannel implements NotificationChannel {
    private final double failureProbability;
    private final Random random;

    public SmsChannel() {
        this(0.15, new Random());
    }

    public SmsChannel(double failureProbability, Random random) {
        if (!Double.isFinite(failureProbability) || failureProbability < 0 || failureProbability > 1)
            throw new IllegalArgumentException("failureProbability must be between 0 and 1");
        if (random == null) throw new IllegalArgumentException("Random source is required");
        this.failureProbability = failureProbability;
        this.random = random;
    }

    @Override
    public void send(Notification notification) throws ChannelDeliveryException {
        if (random.nextDouble() < failureProbability) {
            throw new ChannelDeliveryException(
                    "SMS delivery failed for recipient " + notification.getRecipientId());
        }
    }

    @Override
    public ChannelType getType() {
        return ChannelType.SMS;
    }
}
