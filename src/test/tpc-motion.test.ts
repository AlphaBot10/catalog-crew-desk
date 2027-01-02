import { describe, expect, it } from "vitest";
import { shouldAnimateProduct } from "@/components/tpc/motion-policy";

const running = { playing: true, visible: true, foreground: true, reduced: false };
describe("Corporate product motion", () => {
  it("runs only while requested and visible", () => {
    expect(shouldAnimateProduct(running)).toBe(true);
  });
  it("honors the visitor's pause control", () => {
    expect(shouldAnimateProduct({ ...running, playing: false })).toBe(false);
  });
  it("never autoplays with reduced motion", () => {
    expect(shouldAnimateProduct({ ...running, reduced: true })).toBe(false);
  });
  it("stops when the product is offscreen", () => {
    expect(shouldAnimateProduct({ ...running, visible: false })).toBe(false);
  });
  it("stops in a background tab", () => {
    expect(shouldAnimateProduct({ ...running, foreground: false })).toBe(false);
  });
});