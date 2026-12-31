import { afterEach, expect, test, vi } from "vitest";
import GameCard from "../game/card";
import Player from "../game/player";
import Stats from "./stats";

/**
 * An element stand-in with just what Stats and Hairline touch.
 */
function node(textContent = "") {
  const classes = new Set<string>();
  const attributes: Record<string, string> = {};

  return {
    textContent,
    clientWidth: 220,
    clientHeight: 36,
    offsetWidth: 16,
    style: { width: "", left: "" },
    getAttribute(name: string) {
      return attributes[name] ?? null;
    },
    setAttribute(name: string, value: string) {
      attributes[name] = value;
    },
    attributes,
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
  const defenceValue = node("0");
  const staminaValue = node("0");
  const path = node();
  const stroke = node();
  const meter = node();
  const defenceReadout = node("Defence 0");
  const staminaReadout = node("Stamina 0");
  const root = node();

  defenceValue.offsetWidth = 8;
  staminaValue.offsetWidth = 8;
  root.querySelector = (selector) => {
    if (selector === ".meter") {
      return meter;
    }
    if (selector === ".meter__stroke") {
      return stroke;
    }
    if (selector === ".meter__path") {
      return path;
    }
    if (selector === '[data-stat="defence"]') {
      return defenceValue;
    }
    if (selector === '[data-stat="stamina"]') {
      return staminaValue;
    }
    if (selector === '[data-readout="defence"]') {
      return defenceReadout;
    }
    if (selector === '[data-readout="stamina"]') {
      return staminaReadout;
    }
    return null;
  };

  const stats = new Stats(root as unknown as HTMLElement);
  return {
    stats,
    root,
    meter,
    path,
    defenceValue,
    staminaValue,
    defenceReadout,
    staminaReadout,
  };
}

function tile(value: 7 | 11 = 7) {
  return new GameCard("♦︎", value === 7 ? "7" : "J", value, `${value} of ♦︎`);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("Stats shows unpadded Defence and Stamina once the Red team is guarded", () => {
  const { stats, meter, defenceValue, staminaValue } = statsRoot();
  const player = new Player();

  player.playOffensiveBrawler(7);
  stats.sync(player);
  stats.update(1);

  expect(defenceValue.textContent).toBe("7");
  expect(staminaValue.textContent).toBe("22");
  expect(meter.classList.contains("is-lit")).toBe(true);
});

test("Stats stays dark and keeps named readouts while the Red team is unguarded", () => {
  const { stats, meter, defenceReadout, staminaReadout } = statsRoot();
  const player = new Player();

  stats.sync(player);
  stats.update(0);

  expect(meter.classList.contains("is-lit")).toBe(false);
  expect(defenceReadout.textContent).toBe("Defence 0");
  expect(staminaReadout.textContent).toBe("Stamina 0");
});

test("Stats shows mid values while a count is running", () => {
  const { stats, staminaValue } = statsRoot();
  const player = new Player();

  player.playOffensiveBrawler(7);
  stats.sync(player);
  stats.update(1);
  player.takeAttack(9);
  stats.sync(player);
  stats.update(0.2);

  const mid = Number(staminaValue.textContent);
  expect(mid).toBeLessThan(22);
  expect(mid).toBeGreaterThan(9);
});

test("Hovering an unplayed Tile previews that Tile as a fresh Offensive brawler", () => {
  const { stats, defenceValue, staminaValue, defenceReadout, staminaReadout } =
    statsRoot();
  const player = new Player();

  player.playOffensiveBrawler(4);
  player.takeAttack(9);
  stats.sync(player);
  stats.update(1);
  stats.sync(player, tile(7));
  stats.update(1);

  expect(defenceValue.textContent).toBe("7");
  expect(staminaValue.textContent).toBe("22");
  expect(defenceReadout.textContent).toBe("Defence 7");
  expect(staminaReadout.textContent).toBe("Stamina 22");
});

test("Leaving a Tile returns the live readout while the Red team is still guarded", () => {
  const { stats, defenceValue, staminaValue, defenceReadout } = statsRoot();
  const player = new Player();

  player.playOffensiveBrawler(4);
  player.takeAttack(9);
  stats.sync(player, tile(7));
  stats.update(1);
  stats.sync(player);
  stats.update(1);

  expect(defenceValue.textContent).toBe("4");
  expect(staminaValue.textContent).toBe("9");
  expect(defenceReadout.textContent).toBe("Defence 4");
});

test("The meter blinks when it lights, and when the preview switches to a Tile", () => {
  const { stats, meter } = statsRoot();
  const player = new Player();

  stats.sync(player, tile(7));
  expect(meter.classList.contains("is-blinking")).toBe(true);

  stats.update(1);
  expect(meter.classList.contains("is-blinking")).toBe(false);

  player.playOffensiveBrawler(7);
  stats.sync(player);
  expect(meter.classList.contains("is-blinking")).toBe(false);

  stats.sync(player, tile(11));
  expect(meter.classList.contains("is-blinking")).toBe(true);
});

test("Live Stamina changes do not blink", () => {
  const { stats, meter } = statsRoot();
  const player = new Player();

  player.playOffensiveBrawler(7);
  stats.sync(player);
  stats.update(1);
  player.takeAttack(9);
  stats.sync(player);

  expect(meter.classList.contains("is-blinking")).toBe(false);
});

test("Lighting the meter snaps to the lengths already being shown", () => {
  const { stats, defenceValue, staminaValue, path } = statsRoot();
  const player = new Player();

  stats.sync(player, tile(7));
  stats.update(0);

  expect(defenceValue.textContent).toBe("7");
  expect(staminaValue.textContent).toBe("22");
  expect(path.getAttribute("d")).toMatch(/H \d/);
});

test("A full Stamina hairline plus its number ends at the Health bar", () => {
  const { stats, staminaValue } = statsRoot();
  const player = new Player();

  player.playOffensiveBrawler(7);
  stats.sync(player);
  stats.update(1);

  const farEdge =
    parseFloat(staminaValue.style.left) + staminaValue.offsetWidth;
  expect(farEdge).toBeCloseTo(220, 5);
});

test("Defence 11 reaches half as far as Stamina 22", () => {
  const { stats, defenceValue, staminaValue } = statsRoot();
  const player = new Player();

  stats.sync(player, tile(11));
  stats.update(0);

  const defenceEdge =
    parseFloat(defenceValue.style.left) + defenceValue.offsetWidth;
  const staminaEdge =
    parseFloat(staminaValue.style.left) + staminaValue.offsetWidth;

  expect(defenceEdge).toBeCloseTo(staminaEdge / 2, 5);
});

test("The hairline yields when Stamina grows from one digit to two", () => {
  const { stats, staminaValue } = statsRoot();
  const player = new Player();

  player.setDefence(7);
  player.setStamina(9);
  stats.sync(player);
  stats.update(1);
  const short = parseFloat(staminaValue.style.left);

  staminaValue.offsetWidth = 16;
  player.setStamina(10);
  stats.sync(player);
  stats.update(1);
  const longerValue = parseFloat(staminaValue.style.left);
  const farEdge = longerValue + staminaValue.offsetWidth;

  expect(longerValue).toBeLessThan(short + 20);
  expect(farEdge).toBeCloseTo((10 / 22) * 220, 5);
});

test("The meter is one stroke through the stem and both branches", () => {
  const { stats, path } = statsRoot();
  const player = new Player();

  player.playOffensiveBrawler(7);
  stats.sync(player);
  stats.update(1);

  const drawn = path.getAttribute("d") ?? "";
  expect(drawn.includes(" H 0 H 6 C")).toBe(true);
  expect(drawn.startsWith("M ")).toBe(true);
});

test("Nothing blinks when the player prefers reduced motion", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const { stats, meter, staminaValue } = statsRoot();
  const player = new Player();

  stats.sync(player, tile(7));
  stats.update(1 / 60);

  expect(meter.classList.contains("is-blinking")).toBe(false);
  expect(staminaValue.textContent).toBe("22");
});
