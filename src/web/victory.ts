import Game from "../game/game";
import Card from "../game/card";
import KnockedOut from "./knocked-out";

const MESSAGE = "Victory! Well done!";

/**
 * Victory overlay. Same dim, type, and Restart pill as knocked out.
 * The line is the only difference.
 */
export default class Victory extends KnockedOut {
  constructor(button: HTMLButtonElement) {
    super(button, MESSAGE);
  }
}

/**
 * True once no Opponent is left unplayed in the Wave or the Deck.
 * Red cards may still be sitting in the Wave.
 */
export function reachedVictory(game: Game): boolean {
  const opponentInWave = game.wave.cards.some(
    (card) => !card.getPlayed() && isOpponent(card),
  );

  if (opponentInWave) {
    return false;
  }

  return !game.deck.getCards().some(isOpponent);
}

/**
 * Spades, Clubs, and Jokers. Jokers are dealt as those suits.
 */
function isOpponent(card: Card): boolean {
  const suit = card.getSuit();
  return suit === "♠︎" || suit === "♣︎";
}
