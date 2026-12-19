import { expect, test } from "vitest";
import Player from "../game/player";
import { frame } from "./frame";
import Stats from "./stats";

/**
 * Gap above the cards. Matches the constant in stats.ts.
 */
const STAT_GAP = 28;

/**
 * A stats stand-in with the same shape as the markup in index.html.
 */
function statsRoot() {
  const values = {
    health: { textContent: "21" },
    defence: { textContent: "00" },
    stamina: { textContent: "00" },
  };

  const root = {
    hidden: true,
    style: {
      left: "",
      bottom: "",
    },
    querySelector(selector: string) {
      if (selector === '[data-stat="health"] .stat__value') {
        return values.health;
      }
      if (selector === '[data-stat="defence"] .stat__value') {
        return values.defence;
      }
      if (selector === '[data-stat="stamina"] .stat__value') {
        return values.stamina;
      }
      return null;
    },
  };

  return { root, values };
}

test("Stats sits above the left of the card frame", () => {
  const { root } = statsRoot();
  const stats = new Stats(root as unknown as HTMLElement);
  const width = 1400;
  const height = 800;
  const box = frame(width, height);

  stats.layout(width, height);

  expect(root.style.left).toBe(`${box.left}px`);
  expect(root.style.bottom).toBe(
    `${height - box.top + STAT_GAP * box.scale}px`,
  );
});

test("Stats counts to the Red team's numbers", () => {
  const { root, values } = statsRoot();
  const stats = new Stats(root as unknown as HTMLElement);
  const player = new Player();

  player.setHealth(14);
  player.setDefence(5);
  player.setStamina(9);
  stats.sync(player);
  stats.update(1);

  expect(values.health.textContent).toBe("14");
  expect(values.defence.textContent).toBe("05");
  expect(values.stamina.textContent).toBe("09");
});

test("Stats shows mid values while a count is running", () => {
  const { root, values } = statsRoot();
  const stats = new Stats(root as unknown as HTMLElement);
  const player = new Player();

  player.setHealth(0);
  stats.sync(player);
  stats.update(0.2);

  const mid = Number(values.health.textContent);
  expect(mid).toBeLessThan(21);
  expect(mid).toBeGreaterThan(0);
});

test("Stats show and hide toggle the root", () => {
  const { root } = statsRoot();
  const stats = new Stats(root as unknown as HTMLElement);

  expect(root.hidden).toBe(true);

  stats.show();
  expect(root.hidden).toBe(false);

  stats.hide();
  expect(root.hidden).toBe(true);
});
