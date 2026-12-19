import { afterEach, expect, test, vi } from "vitest";
import Bar from "./bar";

/**
 * A bar stand-in with the same shape as the markup in index.html.
 */
function barRoot() {
  const fill = { style: { width: "" } };
  const attributes: Record<string, string> = {};

  const root = {
    style: { transform: "" },
    setAttribute(name: string, value: string) {
      attributes[name] = value;
    },
    querySelector(selector: string) {
      return selector === ".bar__fill" ? fill : null;
    },
  };

  return { root, fill, attributes };
}

function build(full: number, value?: number) {
  const { root, fill, attributes } = barRoot();
  const bar = new Bar(root as unknown as HTMLElement, full, value);
  return { bar, root, fill, attributes };
}

/**
 * Steps the bar like the game loop does and reports every fill width and
 * swell it wrote along the way.
 */
function run(
  bar: Bar,
  root: { style: { transform: string } },
  fill: { style: { width: string } },
  seconds: number,
) {
  const widths: number[] = [];
  const swells: number[] = [];

  for (let t = 0; t < seconds; t += 1 / 60) {
    bar.update(1 / 60);
    widths.push(parseFloat(fill.style.width));
    swells.push(parseFloat(root.style.transform.replace("scaleY(", "")));
  }

  return { widths, swells };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("A Health bar starts full and at rest", () => {
  const { bar, root, fill, attributes } = build(21);

  bar.update(0);

  expect(fill.style.width).toBe("100%");
  expect(root.style.transform).toBe("scaleY(1)");
  expect(attributes["aria-valuemin"]).toBe("0");
  expect(attributes["aria-valuemax"]).toBe("21");
  expect(attributes["aria-valuenow"]).toBe("21");
  expect(attributes["aria-valuetext"]).toBe("21 of 21");
});

test("A Stamina bar can start empty and at rest", () => {
  const { bar, root, fill, attributes } = build(22, 0);

  bar.update(0);

  expect(fill.style.width).toBe("0%");
  expect(root.style.transform).toBe("scaleY(1)");
  expect(attributes["aria-valuetext"]).toBe("0 of 22");
});

test("A Health bar settles on its share of full Health", () => {
  const { bar, root, fill } = build(28);

  bar.sync(21);
  run(bar, root, fill, 3);

  expect(parseFloat(fill.style.width)).toBeCloseTo(75, 0);
  expect(parseFloat(root.style.transform.replace("scaleY(", ""))).toBeCloseTo(1, 2);
});

test("A Health bar overshoots on a hit and wobbles back", () => {
  const { bar, root, fill } = build(20);

  bar.sync(10);
  const { widths } = run(bar, root, fill, 3);

  expect(Math.min(...widths)).toBeLessThan(50);
  expect(widths[widths.length - 1]).toBeCloseTo(50, 0);
});

test("A Health bar pops when Health changes", () => {
  const { bar, root, fill } = build(21);

  bar.sync(13);
  const { swells } = run(bar, root, fill, 1);

  expect(Math.max(...swells)).toBeGreaterThan(1.2);
});

test("A bigger hit pops the bar more", () => {
  const small = build(21);
  const big = build(21);

  small.bar.sync(19);
  big.bar.sync(9);

  const smallPeak = Math.max(...run(small.bar, small.root, small.fill, 1).swells);
  const bigPeak = Math.max(...run(big.bar, big.root, big.fill, 1).swells);

  expect(bigPeak).toBeGreaterThan(smallPeak);
});

test("A Health bar tells screen readers the new Health at once", () => {
  const { bar, attributes } = build(21);

  bar.sync(15);

  expect(attributes["aria-valuenow"]).toBe("15");
  expect(attributes["aria-valuetext"]).toBe("15 of 21");
});

test("A Health bar jumps without a pop when the player prefers reduced motion", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const { bar, root, fill } = build(20);

  bar.sync(5);
  bar.update(1 / 60);

  expect(fill.style.width).toBe("25%");
  expect(root.style.transform).toBe("scaleY(1)");
});

test("A Health bar never draws past empty or full", () => {
  const { bar, root, fill } = build(21);

  bar.sync(0);
  const down = run(bar, root, fill, 3);
  bar.sync(21);
  const up = run(bar, root, fill, 3);

  expect(Math.min(...down.widths)).toBe(0);
  expect(Math.max(...up.widths)).toBe(100);
  expect(up.widths[up.widths.length - 1]).toBeCloseTo(100, 0);
});
