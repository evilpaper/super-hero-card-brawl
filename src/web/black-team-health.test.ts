import { expect, test } from "vitest";
import Game from "../game/game";
import { frame } from "./frame";
import BlackTeamHealth from "./black-team-health";

/**
 * Gap above the cards. Matches the constant in stats.ts.
 */
const STAT_GAP = 28;

/**
 * A readout stand-in with the same shape as the markup in index.html.
 */
function healthRoot() {
  const value = { textContent: "28" };

  const root = {
    hidden: true,
    style: {
      right: "",
      bottom: "",
    },
    querySelector(selector: string) {
      if (selector === '[data-stat="health"] .stat__value') {
        return value;
      }
      return null;
    },
  };

  return { root, value };
}

test("Black team Health sits above the right of the card frame", () => {
  const { root } = healthRoot();
  const health = new BlackTeamHealth(root as unknown as HTMLElement);
  const width = 1400;
  const height = 800;
  const box = frame(width, height);

  health.layout(width, height);

  expect(root.style.right).toBe(`${width - box.right}px`);
  expect(root.style.bottom).toBe(
    `${height - box.top + STAT_GAP * box.scale}px`,
  );
});

test("Black team Health counts down as Opponents are played", () => {
  const { root, value } = healthRoot();
  const health = new BlackTeamHealth(root as unknown as HTMLElement);
  const game = new Game();
  game.wave.draw(4);
  const [opponent] = game.wave.cards;

  health.sync(game);
  health.update(1);
  expect(value.textContent).toBe("28");

  game.playCard(opponent);
  health.sync(game);
  health.update(1);

  expect(value.textContent).toBe("27");
});

test("Black team Health show and hide toggle the root", () => {
  const { root } = healthRoot();
  const health = new BlackTeamHealth(root as unknown as HTMLElement);

  health.show();
  expect(root.hidden).toBe(false);

  health.hide();
  expect(root.hidden).toBe(true);
});
