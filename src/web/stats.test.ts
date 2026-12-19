import { afterEach, expect, test, vi } from "vitest";
import Player from "../game/player";
import Stats from "./stats";

/**
 * An element stand-in with just what Stats and Bar touch.
 */
function node(textContent = "") {
  const classes = new Set<string>();

  return {
    textContent,
    style: { transform: "", width: "" },
    setAttribute() {},
    classList: {
      toggle(name: string, on: boolean) {
        if (on) {
          classes.add(name);
        } else {
          classes.delete(name);
        }
      },
      contains(name: string) {
        return classes.has(name);
      },
    },
    querySelector(_selector: string): unknown {
      return null;
    },
  };
}

/**
 * A stats stand-in with the same shape as the markup in index.html.
 */
function statsRoot() {
  const defenceValue = node("00");
  const staminaValue = node("00");
  const defence = node();
  const stamina = node();
  const fill = node();
  const bar = node();
  const root = node();

  defence.querySelector = (s) => (s === ".stat__value" ? defenceValue : null);
  stamina.querySelector = (s) => (s === ".stat__value" ? staminaValue : null);
  bar.querySelector = (s) => (s === ".bar__fill" ? fill : null);
  root.querySelector = (s) => {
    if (s === '[data-stat="defence"]') {
      return defence;
    }
    if (s === '[data-stat="stamina"]') {
      return stamina;
    }
    if (s === ".stamina-bar") {
      return bar;
    }
    return null;
  };

  const stats = new Stats(root as unknown as HTMLElement);
  return { stats, root, defence, defenceValue, staminaValue, fill };
}

/**
 * Steps the row like the game loop does and reports the transforms it wrote.
 */
function run(
  stats: Stats,
  read: () => string,
  seconds: number,
  pattern: RegExp,
) {
  const values: number[] = [];

  for (let t = 0; t < seconds; t += 1 / 60) {
    stats.update(1 / 60);
    values.push(parseFloat(read().replace(pattern, "")));
  }

  return values;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("Stats counts to the Red team's Defence and Stamina", () => {
  const { stats, defenceValue, staminaValue } = statsRoot();
  const player = new Player();

  player.setDefence(5);
  player.setStamina(9);
  stats.sync(player);
  stats.update(1);

  expect(defenceValue.textContent).toBe("05");
  expect(staminaValue.textContent).toBe("09");
});

test("Stats shows mid values while a count is running", () => {
  const { stats, staminaValue } = statsRoot();
  const player = new Player();

  player.setStamina(22);
  stats.sync(player);
  stats.update(0.2);

  const mid = Number(staminaValue.textContent);
  expect(mid).toBeLessThan(22);
  expect(mid).toBeGreaterThan(0);
});

test("The Stamina bar starts empty and fills when an Offensive brawler is played", () => {
  const { stats, fill } = statsRoot();
  const player = new Player();

  stats.update(0);
  expect(fill.style.width).toBe("0%");

  player.playOffensiveBrawler(7);
  stats.sync(player);
  for (let t = 0; t < 3; t += 1 / 60) {
    stats.update(1 / 60);
  }

  expect(parseFloat(fill.style.width)).toBeCloseTo(100, 0);
});

test("The Defence box is an outline while the Red team is unguarded", () => {
  const { stats, defence } = statsRoot();
  const player = new Player();

  expect(defence.classList.contains("is-empty")).toBe(true);

  player.playOffensiveBrawler(7);
  stats.sync(player);
  expect(defence.classList.contains("is-empty")).toBe(false);

  player.takeAttack(22);
  stats.sync(player);
  expect(defence.classList.contains("is-empty")).toBe(true);
});

test("The Defence box pops when Defence changes", () => {
  const { stats, defence } = statsRoot();
  const player = new Player();

  player.playOffensiveBrawler(7);
  stats.sync(player);
  const scales = run(stats, () => defence.style.transform, 1, /scale\(|\)/g);

  expect(Math.max(...scales)).toBeGreaterThan(1.05);
  expect(scales[scales.length - 1]).toBeCloseTo(1, 2);
});

test("The row shakes when the Offensive brawler is knocked out, not on a plain hit", () => {
  const { stats, root } = statsRoot();
  const player = new Player();
  const read = () => root.style.transform;
  const pattern = /translateX\(|px\)/g;

  player.playOffensiveBrawler(7);
  stats.sync(player);
  player.takeAttack(9);
  stats.sync(player);
  const hit = run(stats, read, 1, pattern);

  player.takeAttack(12);
  stats.sync(player);
  const knockOut = run(stats, read, 1, pattern);

  expect(Math.max(...hit.map(Math.abs))).toBe(0);
  expect(Math.max(...knockOut.map(Math.abs))).toBeGreaterThan(4);
  expect(knockOut[knockOut.length - 1]).toBeCloseTo(0, 1);
});

test("Nothing pops or shakes when the player prefers reduced motion", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const { stats, root, defence } = statsRoot();
  const player = new Player();

  player.playOffensiveBrawler(7);
  stats.sync(player);
  player.takeAttack(22);
  stats.sync(player);
  stats.update(1 / 60);

  expect(defence.style.transform).toBe("scale(1)");
  expect(root.style.transform).toBe("translateX(0px)");
});
