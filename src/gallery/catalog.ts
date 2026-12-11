import type GameCard from "../game/card";
import type { Rank, Suit } from "../game/card.types";

/**
 * Spades first, matching the order the deck is built in.
 */
const SUITS: Suit[] = ["♠︎", "♥︎", "♣︎", "♦︎"];

/**
 * Two cards can share a value, like the red courts. Rank puts them in a
 * stable order: ace, then the numbers, then the courts, then a joker.
 */
const RANKS: Rank[] = [
  "A",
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
  "Joker",
];

export const SUIT_NAME: Record<Suit, string> = {
  "♠︎": "Spades",
  "♥︎": "Hearts",
  "♣︎": "Clubs",
  "♦︎": "Diamonds",
};

/**
 * One suit, in ascending value, as the catalog shows it.
 */
export type SuitShelf = {
  suit: Suit;
  cards: GameCard[];
};

/**
 * Groups every card by suit and sorts each suit by its value.
 * Ace is not 1 here: the ace of spades is 17 and follows the king.
 */
export function cardsBySuit(cards: readonly GameCard[]): SuitShelf[] {
  return SUITS.map((suit) => ({
    suit,
    cards: cards
      .filter((card) => card.getSuit() === suit)
      .sort((left, right) => compareCards(left, right)),
  })).filter((shelf) => shelf.cards.length > 0);
}

function compareCards(left: GameCard, right: GameCard): number {
  const byValue = left.getValue() - right.getValue();
  if (byValue !== 0) {
    return byValue;
  }
  return RANKS.indexOf(left.getRank()) - RANKS.indexOf(right.getRank());
}
