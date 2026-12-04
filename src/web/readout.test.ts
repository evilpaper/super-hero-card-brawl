import { expect, test } from "vitest";
import Player from "../game/player";
import { frame } from "./frame";
import Readout from "./readout";

/**
 * Gap above the cards. Matches the constant in readout.ts.
 */
const STAT_GAP = 28;

/**
 * A readout stand-in with the same shape as the markup in index.html.
 */
function readoutRoot() {
  const values = {
    health: { textContent: "21" },
    defence: { textContent: "0" },
    stamina: { textContent: "0" },
  };

  const icons = [
    { dataset: { icon: "heart" }, src: "" },
    { dataset: { icon: "tile" }, src: "" },
    { dataset: { icon: "tile" }, src: "" },
  ];

  const root = {
    hidden: true,
    style: {
      left: "",
      bottom: "",
      fontSize: "",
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
    querySelectorAll(selector: string) {
      if (selector === "[data-icon]") {
        return icons;
      }
      return [];
    },
  };

  return { root, values, icons };
}

test("Readout sits above the left of the card frame", () => {
  const { root } = readoutRoot();
  const readout = new Readout(root as unknown as HTMLElement);
  const width = 1400;
  const height = 800;
  const box = frame(width, height);

  readout.layout(width, height);

  expect(root.style.left).toBe(`${box.left}px`);
  expect(root.style.bottom).toBe(
    `${height - box.top + STAT_GAP * box.scale}px`,
  );
  expect(root.style.fontSize).toBe("14px");
});

test("Readout sync writes the player's numbers", () => {
  const { root, values } = readoutRoot();
  const readout = new Readout(root as unknown as HTMLElement);
  const player = new Player();

  player.setHealth(14);
  player.setDefence(5);
  player.setStamina(9);
  readout.sync(player);

  expect(values.health.textContent).toBe("14");
  expect(values.defence.textContent).toBe("5");
  expect(values.stamina.textContent).toBe("9");
});

test("Readout show and hide toggle the root", () => {
  const { root } = readoutRoot();
  const readout = new Readout(root as unknown as HTMLElement);

  expect(root.hidden).toBe(true);

  readout.show();
  expect(root.hidden).toBe(false);

  readout.hide();
  expect(root.hidden).toBe(true);
});

test("Readout wires icon sources from the asset map", () => {
  const { root, icons } = readoutRoot();
  new Readout(root as unknown as HTMLElement);

  expect(icons[0].src).toContain("heart");
  expect(icons[1].src).toContain("tile");
  expect(icons[2].src).toContain("tile");
});
