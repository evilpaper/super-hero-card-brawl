import Deck from "./deck";
import Wave from "./wave";
import Player from "./player";
import Card from "./card";

/**
 * The Black team's Health at the start of a Brawl: one per Opponent in the
 * Deck.
 */
export const BLACK_TEAM_FULL_HEALTH = 28;

export default class Game {
  deck: Deck;
  wave: Wave;
  player: Player;
  private slippedPastPreviousWave: boolean;

  constructor() {
    this.deck = new Deck();
    this.wave = new Wave(this.deck);
    this.player = new Player();
    this.slippedPastPreviousWave = false;
    this.refreshSlipPastAvailability();
  }

  start() {
    this.deck.shuffle();
    this.wave.draw(4);
    this.refreshSlipPastAvailability();
  }

  restart() {
    this.deck = new Deck();
    this.wave = new Wave(this.deck);
    this.player = new Player();
    this.slippedPastPreviousWave = false;
    this.start();
  }

  playCard(card: Card) {
    if (card.getPlayed()) {
      return;
    }

    card.play();
    this.handleCardEffect(card);
    this.refreshSlipPastAvailability();
  }

  slipPast() {
    if (!this.player.getCanSlipPast()) {
      return;
    }

    this.slippedPastPreviousWave = true;
    this.wave.dealNext();
    this.refreshSlipPastAvailability();
  }

  completeWave() {
    this.slippedPastPreviousWave = false;
    this.wave.dealNext();
    this.refreshSlipPastAvailability();
  }

  refreshSlipPastAvailability() {
    this.player.setCanSlipPast(this.canSlipPastCurrentWave());
  }

  private canSlipPastCurrentWave() {
    if (!this.slippedPastPreviousWave) {
      return true;
    }

    const hasUnplayedOpponent = this.wave.cards.some(
      (waveCard) => !waveCard.getPlayed() && waveCard.isOpponent(),
    );

    return !hasUnplayedOpponent;
  }

  /**
   * Opponents not yet knocked out, in the Wave or still in the Deck.
   * Slipping past shuffles Opponents back unplayed, so it leaves this alone.
   */
  getBlackTeamHealth(): number {
    const inWave = this.wave.cards.filter(
      (card) => !card.getPlayed() && card.isOpponent(),
    ).length;
    const inDeck = this.deck.getCards().filter((card) => card.isOpponent()).length;

    return inWave + inDeck;
  }

  handleCardEffect(card: Card) {
    if (this.player.getHealth() <= 0) {
      return;
    }

    switch (card.getSuit()) {
      case "♥︎":
        this.player.playDefensiveBrawler(card.getValue());
        break;
      case "♦︎":
        this.player.playOffensiveBrawler(card.getValue());
        break;
      case "♠︎":
        this.player.takeAttack(card.getValue());
        break;
      case "♣︎":
        this.player.takeAttack(card.getValue());
        break;
    }
  }
}
