import { afterEach, expect, test, vi } from "vitest";
import HealthBar from "./health-bar";

/**
 * A bar stand-in with the same shape as the markup in index.html.
 */
function barRoot() {
  const fill = { style: { width: "" } };
  const attributes: Record<string, string> = {};

  const root = {
    setAttribute(name: string, value: string) {
      attributes[name] = value;
    },
    querySelector(selector: string) {
      return selector === ".health-bar__fill" ? fill : null;
    },
  };

  return { root: root as unknown as HTMLElement, fill, attributes };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("A Health bar starts full", () => {
  const { root, fill, attributes } = barRoot();
  const bar = new HealthBar(root, 21);

  bar.update(0);

  expect(fill.style.width).toBe("100%");
  expect(attributes["aria-valuemin"]).toBe("0");
  expect(attributes["aria-valuemax"]).toBe("21");
  expect(attributes["aria-valuenow"]).toBe("21");
  expect(attributes["aria-valuetext"]).toBe("21 of 21");
});

test("A Health bar fills by its share of full Health", () => {
  const { root, fill } = barRoot();
  const bar = new HealthBar(root, 28);

  bar.sync(21);
  bar.update(1);

  expect(fill.style.width).toBe("75%");
});

test("A Health bar eases toward new Health", () => {
  const { root, fill } = barRoot();
  const bar = new HealthBar(root, 20);

  bar.sync(10);
  bar.update(0.1);

  const mid = parseFloat(fill.style.width);
  expect(mid).toBeLessThan(100);
  expect(mid).toBeGreaterThan(50);

  bar.update(1);
  expect(fill.style.width).toBe("50%");
});

test("A Health bar tells screen readers the new Health at once", () => {
  const { root, attributes } = barRoot();
  const bar = new HealthBar(root, 21);

  bar.sync(15);

  expect(attributes["aria-valuenow"]).toBe("15");
  expect(attributes["aria-valuetext"]).toBe("15 of 21");
});

test("A Health bar jumps when the player prefers reduced motion", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const { root, fill } = barRoot();
  const bar = new HealthBar(root, 20);

  bar.sync(5);
  bar.update(0);

  expect(fill.style.width).toBe("25%");
});

test("A Health bar refills when Health comes back", () => {
  const { root, fill } = barRoot();
  const bar = new HealthBar(root, 21);

  bar.sync(0);
  bar.update(1);
  expect(fill.style.width).toBe("0%");

  bar.sync(21);
  bar.update(1);
  expect(fill.style.width).toBe("100%");
});
