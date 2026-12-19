import { expect, test } from "vitest";
import Player from "../game/player";
import Stats from "./stats";

/**
 * A stats stand-in with the same shape as the markup in index.html.
 */
function statsRoot() {
  const values = {
    defence: { textContent: "00" },
    stamina: { textContent: "00" },
  };

  const root = {
    querySelector(selector: string) {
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

test("Stats counts to the Red team's Defence and Stamina", () => {
  const { root, values } = statsRoot();
  const stats = new Stats(root as unknown as HTMLElement);
  const player = new Player();

  player.setDefence(5);
  player.setStamina(9);
  stats.sync(player);
  stats.update(1);

  expect(values.defence.textContent).toBe("05");
  expect(values.stamina.textContent).toBe("09");
});

test("Stats shows mid values while a count is running", () => {
  const { root, values } = statsRoot();
  const stats = new Stats(root as unknown as HTMLElement);
  const player = new Player();

  player.setStamina(22);
  stats.sync(player);
  stats.update(0.2);

  const mid = Number(values.stamina.textContent);
  expect(mid).toBeLessThan(22);
  expect(mid).toBeGreaterThan(0);
});
