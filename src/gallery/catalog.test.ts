import { expect, test } from "vitest";

import Deck from "../game/deck";
import { cardsBySuit } from "./catalog";

test("groups the deck by suit, then by value", () => {
  const shelves = cardsBySuit(new Deck().getCards());

  expect(shelves.map((shelf) => shelf.suit)).toEqual(["♠︎", "♥︎", "♣︎", "♦︎"]);
  expect(shelves.reduce((count, shelf) => count + shelf.cards.length, 0)).toBe(
    54,
  );

  expect(shelves[0].cards.map((card) => card.getRank())).toEqual([
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "J",
    "Q",
    "K",
    "A",
    "Joker",
  ]);

  /**
   * Hearts share 11 across the ace and the courts, so rank breaks the tie
   * and the ace still comes before the jack.
   */
  expect(shelves[1].cards.map((card) => card.getRank())).toEqual([
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "A",
    "J",
    "Q",
    "K",
  ]);

  const spades = shelves[0].cards;
  const clubs = shelves[2].cards;
  expect(spades[spades.length - 1].getName()).toBe("Joker B");
  expect(clubs[clubs.length - 1].getName()).toBe("Joker A");
});
