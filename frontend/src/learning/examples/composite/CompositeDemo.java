package com.lld.learning.examples.composite;

public final class CompositeDemo {
    public static void main(String[] args) {
        // Plain arithmetic is enough before a recursive grouping requirement exists.
        System.out.println("plain total = " + (20 + 10));
        WorkItem read = new Task("Read", 20);
        var practice = new TaskGroup("Practice").add(new Task("Code", 30)).add(new Task("  review  ", 10));
        var lesson = new TaskGroup("Lesson").add(read).add(practice);
        System.out.println("leaf = " + read.minutes());
        System.out.println("nested = " + lesson.minutes());
        System.out.println(lesson.outline());
        lesson.add(practice); // Same object, counted at both positions.
        System.out.println("repeated group = " + lesson.minutes());
        practice.add(new Task("Discuss", 5));
        System.out.println("after shared edit = " + lesson.minutes());
        try { practice.add(lesson); }
        catch (IllegalArgumentException e) { System.out.println("rejected = " + e.getMessage()); }
        System.out.println("after rejection = " + lesson.minutes());
        WorkItem empty = new TaskGroup("Empty");
        System.out.println("empty = " + empty.minutes());
        var huge = new TaskGroup("Huge").add(new Task("Max", Integer.MAX_VALUE)).add(new Task("One", 1));
        try { huge.minutes(); }
        catch (ArithmeticException e) { System.out.println("overflow = " + e.getClass().getSimpleName()); }
    }
}
