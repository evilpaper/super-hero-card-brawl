import Game from "../game/game";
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
 * True once the Black team is knocked out: no Opponent is left unplayed in
 * the Wave or the Deck. Red cards may still be sitting in the Wave.
 */
export function reachedVictory(game: Game): boolean {
  return game.getBlackTeamHealth() === 0;
}
