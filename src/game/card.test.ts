import { expect, test } from "vitest";

import Card from "./card";

const card = new Card("♠︎", "9", 9, "Sabretooth");

test("Card get initialised with correct properties", () => {
  expect(card).toEqual({
    name: "Sabretooth",
    rank: "9",
    suit: "♠︎",
    value: 9,
    played: false,
    id: expect.any(String),
  });
});

test("Spades, Clubs and Jokers are Opponents; Hearts and Tiles are not", () => {
  expect(new Card("♠︎", "2", 2, "2 of ♠︎").isOpponent()).toBe(true);
  expect(new Card("♣︎", "Joker", 21, "Joker A").isOpponent()).toBe(true);
  expect(new Card("♥︎", "2", 2, "2 of ♥︎").isOpponent()).toBe(false);
  expect(new Card("♦︎", "2", 2, "2 of ♦︎").isOpponent()).toBe(false);
});

test("Card get played", () => {
  card.play();
  expect(card.getPlayed()).toEqual(true);
});
