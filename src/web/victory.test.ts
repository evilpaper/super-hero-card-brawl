import { expect, test } from "vitest";
import { frame } from "./frame";
import Game from "../game/game";
import Deck from "../game/deck";
import Card from "../game/card";
import KnockedOut from "./knocked-out";
import Victory, { reachedVictory } from "./victory";

/**
 * Gap under the card row. Matches the constant in knocked-out.ts.
 */
const BUTTON_GAP = 20;

/**
 * A button stand-in. Tests run in node, where there is no document.
 */
function restartButton() {
  const listeners: Array<() => void> = [];
  let hidden = true;

  return {
    get hidden() {
      return hidden;
    },
    set hidden(value: boolean) {
      hidden = value;
    },
    style: {
      right: "",
      top: "",
    },
    addEventListener(_type: "click", listener: () => void) {
      listeners.push(listener);
    },
    focus() {},
    click() {
      for (const listener of listeners) {
        listener();
      }
    },
  };
}

/**
 * Canvas stand-in that records the line and the type used to paint it.
 */
function paintContext() {
  const texts: string[] = [];
  const raw = {
    fillRect: () => {},
    fillText: (text: string) => texts.push(text),
    measureText: (text: string) => ({ width: text.length * 20 }),
    fillStyle: "",
    font: "",
    textAlign: "left",
    textBaseline: "top",
  };

  return {
    texts,
    raw,
    ctx: raw as unknown as CanvasRenderingContext2D,
  };
}

test("Victory is hidden until show, and Restart is active while it shows", () => {
  const button = restartButton();
  const victory = new Victory(button as unknown as HTMLButtonElement);
  victory.layout(1400, 800);

  expect(victory.isShowing()).toBe(false);
  expect(button.hidden).toBe(true);

  victory.show();

  expect(victory.isShowing()).toBe(true);
  expect(button.hidden).toBe(false);

  victory.hide();

  expect(victory.isShowing()).toBe(false);
  expect(button.hidden).toBe(true);
});

test("draw is a no-op while hidden", () => {
  const victory = new Victory(restartButton() as unknown as HTMLButtonElement);
  victory.layout(1400, 800);

  const calls: string[] = [];
  const ctx = {
    fillRect: () => calls.push("fill"),
    fillText: () => calls.push("text"),
    measureText: (text: string) => ({ width: text.length * 20 }),
    fillStyle: "",
    font: "",
    textAlign: "left",
    textBaseline: "top",
  } as unknown as CanvasRenderingContext2D;

  victory.draw(ctx);

  expect(calls).toEqual([]);
});

test("draw paints the victory line with the same type as knocked out", () => {
  const victory = new Victory(restartButton() as unknown as HTMLButtonElement);
  const knockedOut = new KnockedOut(
    restartButton() as unknown as HTMLButtonElement,
  );
  victory.layout(1400, 800);
  knockedOut.layout(1400, 800);
  victory.show();
  knockedOut.show();

  const victoryPaint = paintContext();
  const knockedOutPaint = paintContext();

  victory.draw(victoryPaint.ctx);
  knockedOut.draw(knockedOutPaint.ctx);

  expect(victoryPaint.texts).toEqual(["Victory! Well done!"]);
  expect(victoryPaint.raw.font).toBe(knockedOutPaint.raw.font);
  expect(victoryPaint.raw.fillStyle).toBe(knockedOutPaint.raw.fillStyle);
  expect(victoryPaint.raw.textAlign).toBe(knockedOutPaint.raw.textAlign);
  expect(victoryPaint.raw.textBaseline).toBe(knockedOutPaint.raw.textBaseline);
  expect(victoryPaint.raw.font).toBe(
    '72px "Whyte Inktrap Heavy", sans-serif',
  );
});

test("Restart sits under the right of the card frame", () => {
  const button = restartButton();
  const victory = new Victory(button as unknown as HTMLButtonElement);
  const width = 1400;
  const height = 800;

  victory.layout(width, height);

  const box = frame(width, height);

  expect(button.style.right).toBe(`${width - box.right}px`);
  expect(button.style.top).toBe(`${box.bottom + BUTTON_GAP * box.scale}px`);
});

test("Restart click is delivered only while showing", () => {
  const button = restartButton();
  const victory = new Victory(button as unknown as HTMLButtonElement);
  let restarts = 0;

  victory.listen(() => {
    restarts += 1;
  });

  button.click();
  expect(restarts).toBe(0);

  victory.show();
  button.click();
  expect(restarts).toBe(1);

  victory.hide();
  button.click();
  expect(restarts).toBe(1);
});

/**
 * Pull every card out of the deck so a test can put back only what it needs.
 */
function emptyDeck(deck: Deck) {
  while (deck.getCardCount() > 0) {
    deck.drawCard(Math.min(4, deck.getCardCount()));
  }
}

/**
 * Spades, Clubs, and Jokers, matched the same way the deck builds them.
 */
function isOpponent(card: Card): boolean {
  const suit = card.getSuit();
  return suit === "♠︎" || suit === "♣︎";
}

test("a dealt brawl is not victory while opponents remain in the deck", () => {
  const game = new Game();
  game.start();

  expect(reachedVictory(game)).toBe(false);
});

test("victory is the moment no opponent is left unplayed, even if red cards remain", () => {
  const game = new Game();
  const cards = game.deck.getCards();
  const opponents = cards.filter(isOpponent);
  const reds = cards.filter((card) => !isOpponent(card));

  emptyDeck(game.deck);
  opponents.forEach((card) => card.play());
  game.wave.cards = [opponents[0], ...reds.slice(0, 3)];

  for (let i = 3; i < reds.length; i += 4) {
    game.deck.returnCard(reds.slice(i, i + 4));
  }

  expect(reachedVictory(game)).toBe(true);
});

test("an unplayed opponent in the wave is not victory", () => {
  const game = new Game();
  const cards = game.deck.getCards();
  const opponent = cards.find(isOpponent)!;
  const red = cards.find((card) => !isOpponent(card))!;

  emptyDeck(game.deck);
  game.wave.cards = [opponent, red];

  expect(reachedVictory(game)).toBe(false);
});

test("an opponent still in the deck is not victory", () => {
  const game = new Game();
  const cards = game.deck.getCards();
  const opponent = cards.find(isOpponent)!;
  const reds = cards.filter((card) => !isOpponent(card));

  emptyDeck(game.deck);
  game.wave.cards = reds.slice(0, 4);
  game.deck.returnCard([opponent]);

  expect(reachedVictory(game)).toBe(false);
});
