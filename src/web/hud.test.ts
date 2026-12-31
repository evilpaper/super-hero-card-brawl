import { expect, test } from "vitest";
import Game from "../game/game";
import Card from "../game/card";
import { CARD_WIDTH } from "./card";
import { frame } from "./frame";
import Hud, { HUD_GAP } from "./hud";

/**
 * An element stand-in with just what Hud, Bar, and Stats touch.
 */
function node(textContent = "") {
  const classes = new Set<string>();
  const attributes: Record<string, string> = {};

  return {
    hidden: true,
    textContent,
    clientWidth: 220,
    offsetWidth: 16,
    style: {
      left: "",
      right: "",
      bottom: "",
      transform: "",
      width: "",
      setProperty(_name: string, _value: string) {},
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
 * A HUD stand-in with the same shape as the markup in index.html.
 */
function hudRoot() {
  const properties: Record<string, string> = {};
  const redFill = node();
  const blackFill = node();
  const redBar = node();
  const blackBar = node();
  const defenceLine = node();
  const staminaLine = node();
  const defenceValue = node("0");
  const staminaValue = node("0");
  const defence = node();
  const stamina = node();
  const meter = node();
  const fork = node();
  const defenceReadout = node("Defence 0");
  const staminaReadout = node("Stamina 0");
  const stats = node();
  const root = node();

  defenceValue.offsetWidth = 8;
  staminaValue.offsetWidth = 8;
  redBar.querySelector = (selector) =>
    selector === ".bar__fill" ? redFill : null;
  blackBar.querySelector = (selector) =>
    selector === ".bar__fill" ? blackFill : null;
  defence.querySelector = (selector) => {
    if (selector === ".meter__line") {
      return defenceLine;
    }
    if (selector === ".meter__value") {
      return defenceValue;
    }
    return null;
  };
  stamina.querySelector = (selector) => {
    if (selector === ".meter__line") {
      return staminaLine;
    }
    if (selector === ".meter__value") {
      return staminaValue;
    }
    return null;
  };
  stats.querySelector = (selector) => {
    if (selector === ".meter") {
      return meter;
    }
    if (selector === ".meter__fork") {
      return fork;
    }
    if (selector === '[data-stat="defence"]') {
      return defence;
    }
    if (selector === '[data-stat="stamina"]') {
      return stamina;
    }
    if (selector === '[data-readout="defence"]') {
      return defenceReadout;
    }
    if (selector === '[data-readout="stamina"]') {
      return staminaReadout;
    }
    return null;
  };
  root.querySelector = (selector) => {
    if (selector === ".health-bar--red-team") {
      return redBar;
    }
    if (selector === ".health-bar--black-team") {
      return blackBar;
    }
    if (selector === ".stats") {
      return stats;
    }
    return null;
  };
  root.style.setProperty = (name, value) => {
    properties[name] = value;
  };

  return {
    root,
    properties,
    redFill,
    blackFill,
    redBar,
    blackBar,
    defenceValue,
    staminaValue,
    meter,
  };
}

test("The HUD spans the card row and sits above it", () => {
  const { root, properties } = hudRoot();
  const hud = new Hud(root as unknown as HTMLElement);
  const width = 1400;
  const height = 800;
  const box = frame(width, height);

  hud.layout(width, height);

  expect(root.style.left).toBe(`${box.left}px`);
  expect(root.style.right).toBe(`${width - box.right}px`);
  expect(root.style.bottom).toBe(
    `${height - box.top + HUD_GAP * box.scale}px`,
  );
  expect(properties["--card-width"]).toBe(`${CARD_WIDTH * box.scale}px`);
});

test("The HUD show and hide toggle the root", () => {
  const { root } = hudRoot();
  const hud = new Hud(root as unknown as HTMLElement);

  hud.show();
  expect(root.hidden).toBe(false);

  hud.hide();
  expect(root.hidden).toBe(true);
});

test("The HUD shows both teams' Health from the Brawl", () => {
  const { root, redFill, blackFill, redBar, blackBar } = hudRoot();
  const hud = new Hud(root as unknown as HTMLElement);
  const game = new Game();
  game.start();

  hud.sync(game);
  hud.update(0);

  expect(redFill.style.width).toBe("100%");
  expect(blackFill.style.width).toBe("100%");
  expect(redBar.attributes["aria-valuenow"]).toBe("21");
  expect(blackBar.attributes["aria-valuenow"]).toBe("28");

  game.player.takeAttack(7);
  hud.sync(game);
  hud.update(1);

  expect(parseFloat(redFill.style.width)).toBeCloseTo((14 / 21) * 100, 0);
  expect(redBar.attributes["aria-valuenow"]).toBe("14");
});

test("The HUD shows the Red team's Defence and Stamina from the Brawl", () => {
  const { root, defenceValue, staminaValue, meter } = hudRoot();
  const hud = new Hud(root as unknown as HTMLElement);
  const game = new Game();
  game.start();
  game.wave.cards = [new Card("♦︎", "7", 7, "7 of ♦︎")];

  hud.sync(game);
  hud.update(1);
  expect(defenceValue.textContent).toBe("0");
  expect(staminaValue.textContent).toBe("0");
  expect(meter.classList.contains("is-lit")).toBe(false);

  game.playCard(game.wave.cards[0]);
  hud.sync(game);
  hud.update(1);

  expect(defenceValue.textContent).toBe("7");
  expect(staminaValue.textContent).toBe("22");
  expect(meter.classList.contains("is-lit")).toBe(true);
});

test("The HUD previews an unplayed Tile passed in from the view", () => {
  const { root, defenceValue, staminaValue } = hudRoot();
  const hud = new Hud(root as unknown as HTMLElement);
  const game = new Game();
  const preview = new Card("♦︎", "7", 7, "7 of ♦︎");
  game.start();

  hud.sync(game, preview);
  hud.update(0);

  expect(defenceValue.textContent).toBe("7");
  expect(staminaValue.textContent).toBe("22");
});
