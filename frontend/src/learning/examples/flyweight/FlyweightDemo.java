package com.lld.learning.examples.flyweight;

public final class FlyweightDemo {
    public static void main(String[] args) {
        var pool = new StylePool();
        var first = new PositionedGlyph(pool.get("Mono", 12, false), new Placement('A', 0, 0));
        var second = new PositionedGlyph(pool.get(new String("Mono"), 12, false), new Placement('B', 10, 0));
        System.out.println("shared=" + (first.style() == second.style()) + ", pool=" + pool.size());
        System.out.println(first.render());
        System.out.println(second.render());
        var moved = new PositionedGlyph(first.style(), new Placement('A', 20, 5));
        System.out.println("moved=" + moved.render());
        var bold = pool.get("Mono", 12, true);
        System.out.println("bold shares=" + (bold == first.style()) + ", pool=" + pool.size());
        try { pool.get("Mono", 0, false); }
        catch (IllegalArgumentException e) { System.out.println("rejected=" + e.getMessage() + ", pool=" + pool.size()); }
        var other = new StylePool().get("Mono", 12, false);
        System.out.println("other pool same=" + (other == first.style()) + ", equal=" + other.equals(first.style()));
    }
}
