import { expect, test } from "vitest";
import GameCard from "../game/card";
import Card from "./card";
import selectedTile from "./selected-tile";

function view(suit: "♦︎" | "♥︎" | "♠︎", value: 7 | 5 = 7) {
  const rank = value === 7 ? "7" : "5";
  return new Card(new GameCard(suit, rank, value, `${rank} of ${suit}`));
}

test("An unplayed Tile under the pointer is the selected Tile", () => {
  const card = view("♦︎");
  card.setPointer(0, 0);

  expect(selectedTile([card])).toBe(card.getCard());
});

test("A dragged unplayed Tile stays selected after the pointer leaves", () => {
  const card = view("♦︎");
  card.grab();
  card.setPointer(null, null);

  expect(selectedTile([card])).toBe(card.getCard());
});

test("Hearts, Opponents, and played Tiles do not select", () => {
  const heart = view("♥︎", 5);
  const opponent = view("♠︎", 5);
  const played = view("♦︎");
  heart.setPointer(0, 0);
  opponent.setPointer(0, 0);
  played.getCard().play();
  played.setPointer(0, 0);

  expect(selectedTile([heart, opponent, played])).toBeNull();
});

test("Dropping a dragged Tile without playing clears the selection", () => {
  const card = view("♦︎");
  card.grab();
  card.letGo();

  expect(selectedTile([card])).toBeNull();
});
