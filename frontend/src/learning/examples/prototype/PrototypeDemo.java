package com.lld.learning.examples.prototype;

public final class PrototypeDemo {
    /** The client dispatches through Card; no concrete-type switch constructs copies. */
    public static Card duplicate(Card prototype) { return prototype.copy(); }

    public static void main(String[] args) {
        TextCard original = new TextCard("Notice", "blue", 2);
        TextCard alias = original;
        print("original", original);
        System.out.println("alias same root: " + (alias == original));

        TextCard shallow = original.shallowCopy();
        TextCard independent = original.copy();
        System.out.println("shallow same root: " + (shallow == original));
        System.out.println("shallow same style: " + (shallow.style() == original.style()));
        System.out.println("copy same style: " + (independent.style() == original.style()));

        alias.rename("Edited");
        original.style().color("red");
        original.style().borderWidth(4);
        print("original after edit", original);
        print("shallow after edit", shallow);
        print("copy after edit", independent);

        shallow.style().borderWidth(6);
        independent.rename("Personal");
        independent.style().color("green");
        print("original final", original);
        print("shallow final", shallow);
        print("copy final", independent);

        ScoreCard points = new ScoreCard("Points", 7);
        for (Card prototype : new Card[]{original, points}) {
            Card result = duplicate(prototype);
            System.out.println("dispatch: " + result.getClass().getSimpleName() + " title="
                    + result.title() + " sameRoot=" + (result == prototype));
        }
        ScoreCard pointsCopy = points.copy();
        pointsCopy.increment();
        System.out.println("scores: original=" + points.score() + " copy=" + pointsCopy.score());
    }

    private static void print(String label, TextCard card) {
        System.out.println(label + ": " + card.title() + " color=" + card.style().color()
                + " border=" + card.style().borderWidth());
    }
}
