package com.lld.learning.examples.bridge;

public final class BridgeDemo {
    public static void main(String[] args) {
        // Plain solution for one known-valid shape in one format.
        int x = 2, y = 3, radius = 4;
        String plain = "circle at (" + x + "," + y + "), radius=" + radius;
        System.out.println("plain: " + plain);

        Renderer text = new TextRenderer();
        Renderer svg = new SvgRenderer();
        Circle circleText = new Circle(text, 2, 3, 4);
        Circle circleSvg = new Circle(svg, 2, 3, 4);
        Rectangle rectangleText = new Rectangle(text, 5, 6, 7, 8);
        Rectangle rectangleSvg = new Rectangle(svg, 5, 6, 7, 8);
        // The client needs only the abstraction after construction.
        for (Shape shape : new Shape[]{circleText, circleSvg, rectangleText, rectangleSvg}) {
            System.out.println(shape.draw());
        }
        circleText.moveTo(9, 10);
        try {
            circleText.moveTo(20, -1);
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }
        System.out.println("moved: " + circleText.draw());
        System.out.println("other: " + rectangleText.draw());
    }
}
