package com.lld.learning.examples.adapter;

import java.nio.charset.StandardCharsets;

public final class AdapterDemo {
    public static void main(String[] args) {
        // Plain integration for a one-off known-valid call; no reusable client yet.
        int code = new LegacyPager(false).post("Hi".getBytes(StandardCharsets.UTF_8), 7);
        System.out.println("direct legacy status: " + code);

        LegacyPager pager = new LegacyPager(false);
        MessageSender sender = new PagerAdapter(pager);
        AlertClient client = new AlertClient(sender);
        System.out.println(client.notify("box:7", " Hi "));
        System.out.println("translated mailbox=" + pager.lastMailbox() + " bytes=" + pager.lastByteCount()
                + " text=[" + pager.lastText() + "] calls=" + pager.calls());
        System.out.println(client.notify("box:99", "éééééé"));
        System.out.println("unicode bytes=" + pager.lastByteCount() + " calls=" + pager.calls());

        try { client.notify("box:0", null); }
        catch (IllegalArgumentException rejected) { System.out.println(rejected.getMessage()); }
        try { client.notify("box:7", "ééééééé"); }
        catch (IllegalArgumentException rejected) { System.out.println(rejected.getMessage()); }
        System.out.println("after rejection calls=" + pager.calls() + " mailbox=" + pager.lastMailbox());

        AlertClient busyClient = new AlertClient(new PagerAdapter(new LegacyPager(true)));
        System.out.println(busyClient.notify("box:1", "Hi"));
        System.out.println("recovered: " + client.notify("box:1", "OK"));
    }
}
