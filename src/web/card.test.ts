import { expect, test } from "vitest";
import GameCard from "../game/card";
import Card, { CARD_HEIGHT, CARD_WIDTH } from "./card";

function makeCard() {
  return new Card(new GameCard("♠︎", "5", 5, "5 of ♠︎"));
}

test("contains should hit the card where it is placed", () => {
  const card = makeCard();
  card.placeAt(100, 100);

  expect(card.contains(100, 100)).toBe(true);
  expect(card.contains(100 + CARD_WIDTH / 2 - 1, 100)).toBe(true);
  expect(card.contains(100 + CARD_WIDTH / 2 + 1, 100)).toBe(false);
});

test("contains should follow the card's rotation", () => {
  const card = makeCard();
  card.placeAt(0, 0, Math.PI / 2);

  /**
   * Turned a quarter, the card is wider than it is tall.
   */
  expect(card.contains(CARD_HEIGHT / 2 - 1, 0)).toBe(true);
  expect(card.contains(0, CARD_HEIGHT / 2 - 1)).toBe(false);
});

test("contains should follow the card's scale", () => {
  const card = makeCard();
  card.placeAt(0, 0, 0, 0.5);

  expect(card.contains(CARD_WIDTH / 4 - 1, 0)).toBe(true);
  expect(card.contains(CARD_WIDTH / 4 + 1, 0)).toBe(false);
});

test("A card should grow under the pointer and settle back when it leaves", () => {
  const card = makeCard();
  card.placeAt(0, 0);
  const pastRest = CARD_WIDTH / 2 + 2;

  expect(card.contains(pastRest, 0)).toBe(false);
  expect(card.getDepth()).toBe(0);

  card.setPointer(0, 0);

  expect(card.getDepth()).toBeGreaterThan(0);

  for (let frame = 0; frame < 90; frame++) {
    card.update(1 / 60);
  }

  expect(card.contains(pastRest, 0)).toBe(true);

  card.setPointer(null, null);

  for (let frame = 0; frame < 90; frame++) {
    card.update(1 / 60);
  }

  expect(card.contains(pastRest, 0)).toBe(false);
  expect(card.getDepth()).toBe(0);
});

test("A card should stop being tappable once it is played", () => {
  const card = makeCard();

  expect(card.isTappable()).toBe(true);
  card.getCard().play();
  expect(card.isTappable()).toBe(false);
});

/**
 * The first rotate is the card's own pose. Later rotates belong to the art.
 */
function drawnRotation(card: Card): number {
  let rotation = 0;
  let first = true;
  const ctx = new Proxy({} as CanvasRenderingContext2D, {
    get(_target, property) {
      if (property === "rotate") {
        return (angle: number) => {
          if (first) {
            rotation = angle;
            first = false;
          }
        };
      }

      return () => undefined;
    },
    set() {
      return true;
    },
  });

  card.draw(ctx);
  return rotation;
}

test("A resting card rocks back and forth", () => {
  const card = makeCard();
  card.placeAt(0, 0);
  const angles: number[] = [];

  for (let frame = 0; frame < 8 * 60; frame++) {
    card.update(1 / 60);
    angles.push(drawnRotation(card));
  }

  expect(Math.max(...angles)).toBeGreaterThan(0.03);
  expect(Math.min(...angles)).toBeLessThan(-0.03);
});

test("Neighbouring cards rock on their own", () => {
  const left = makeCard();
  const right = makeCard();
  left.placeAt(0, 0);
  right.placeAt(0, 0);
  const leftAngles: number[] = [];
  const rightAngles: number[] = [];

  for (let frame = 0; frame < 8 * 60; frame++) {
    left.update(1 / 60);
    right.update(1 / 60);
    leftAngles.push(drawnRotation(left));
    rightAngles.push(drawnRotation(right));
  }

  expect(leftAngles).not.toEqual(rightAngles);
});

test("A lifted card lets the rock fade", () => {
  const card = makeCard();
  card.placeAt(0, 0);
  card.setPointer(0, 0);

  for (let frame = 0; frame < 90; frame++) {
    card.update(1 / 60);
  }

  expect(Math.abs(drawnRotation(card))).toBeLessThan(0.02);
});

test("A grabbed card should stay lifted after the pointer leaves", () => {
  const card = makeCard();
  card.placeAt(0, 0);
  card.grab();
  card.setPointer(null, null);

  expect(card.getDepth()).toBeGreaterThan(0);

  card.letGo();

  expect(card.getDepth()).toBe(0);
});

test("The HUD can tell when a card is under the pointer or in the hand", () => {
  const card = makeCard();

  expect(card.isPointerOver()).toBe(false);
  expect(card.isGrabbed()).toBe(false);

  card.setPointer(0, 0);
  expect(card.isPointerOver()).toBe(true);

  card.setPointer(null, null);
  card.grab();
  expect(card.isPointerOver()).toBe(false);
  expect(card.isGrabbed()).toBe(true);
});

