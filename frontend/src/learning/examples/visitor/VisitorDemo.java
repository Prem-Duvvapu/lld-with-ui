package com.lld.learning.examples.visitor;

public final class VisitorDemo {
    public static void main(String[] args) {
        // Execute the direct alternative before constructing any visitor.
        Article article = new Article("  Guide  ", 120);
        Video video = new Video("Clip", 30);
        System.out.println("plain article cents=" + Math.multiplyExact(article.words(), 2));
        System.out.println("plain video cents=" + Math.multiplyExact(video.seconds(), 5));

        Element first = article, second = video;
        Visitor<Integer> cost = new CostVisitor(2, 5);
        System.out.println("visitor article cents=" + first.accept(cost));
        System.out.println("visitor video cents=" + second.accept(cost));
        Visitor<String> label = new LabelVisitor();
        System.out.println(first.accept(label));
        System.out.println(second.accept(label));
        System.out.println("free article cents=" + first.accept(new CostVisitor(0, 0)));
        try { new Article("Bad", -1); }
        catch (IllegalArgumentException e) { System.out.println("rejected: " + e.getMessage()); }
        try { new Article("Huge", Integer.MAX_VALUE).accept(cost); }
        catch (ArithmeticException e) { System.out.println("overflow rejected"); }
        System.out.println("after rejection cents=" + first.accept(cost));
    }
}
