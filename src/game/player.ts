/**
 * The Red team's Health at the start of a Brawl, and the most it can be
 * restored to.
 */
export const RED_TEAM_FULL_HEALTH = 21;

/**
 * The Red team's Stamina when an Offensive brawler is played, above any
 * Opponent's value.
 */
export const REFRESHED_STAMINA = 22;

/**
 * The player, who plays the Red team. Holds the Red team's Health, Defence
 * and Stamina, and whether the player may slip past or heal right now.
 */
export default class Player {
  private health: number;
  private defence: number;
  private stamina: number;
  private canSlipPast: boolean;
  private canHeal: boolean;

  /**
   * Starts the Red team at full Health, with no Offensive brawler engaged.
   */
  constructor() {
    this.health = RED_TEAM_FULL_HEALTH;
    this.defence = 0;
    this.stamina = 0;
    this.canSlipPast = true;
    this.canHeal = true;
  }

  /**
   * Gets the Red team's Health.
   * @returns {number} The current health of the player.
   */
  getHealth(): number {
    return this.health;
  }

  /**
   * Sets the Red team's Health with validation.
   * @param {number} value - The new health value.
   */
  setHealth(value: number): void {
    if (value < 0) {
      /**
       * Ensure health doesn't go below 0.
       */
      this.health = 0;
    } else if (value > RED_TEAM_FULL_HEALTH) {
      this.health = RED_TEAM_FULL_HEALTH;
    } else {
      this.health = value;
    }
  }

  /**
   * Gets the Red team's Defence.
   * @returns {number} The current defence of the player.
   */
  getDefence(): number {
    return this.defence;
  }

  /**
   * Sets the Red team's Defence.
   * @param {number} value - The new defence value.
   */
  setDefence(value: number): void {
    this.defence = value;
  }

  /**
   * Gets the Red team's Stamina.
   * @returns {number} The current stamina of the player.
   */
  getStamina(): number {
    return this.stamina;
  }

  /**
   * Sets the Red team's Stamina.
   * @param {number} value - The new stamina value.
   */
  setStamina(value: number): void {
    this.stamina = value;
  }

  getCanSlipPast(): boolean {
    return this.canSlipPast;
  }

  setCanSlipPast(value: boolean): void {
    this.canSlipPast = value;
  }

  getCanHeal(): boolean {
    return this.canHeal;
  }

  setCanHeal(value: boolean): void {
    this.canHeal = value;
  }

  /**
   * Plays a Defensive brawler, restoring the Red team's Health.
   * @param {number} brawlerValue - The value of the Defensive brawler.
   */
  playDefensiveBrawler(brawlerValue: number): void {
    if (this.canHeal) {
      this.setHealth(this.getHealth() + brawlerValue);
      this.setCanHeal(false);
    }
  }

  /**
   * Plays an Offensive brawler: Defence becomes its value and Stamina is
   * refreshed. A Defensive brawler can restore Health again afterwards.
   *
   * @param {number} brawlerValue - The value of the Offensive brawler, which becomes the Red team's Defence.
   */
  playOffensiveBrawler(brawlerValue: number): void {
    this.setDefence(brawlerValue);
    this.setStamina(REFRESHED_STAMINA);

    /**
     * If canHeal is false, reset it to true
     */
    if (!this.getCanHeal()) {
      this.setCanHeal(true);
    }
  }

  /**
   * The Red team takes an Opponent's attack. An Opponent at or above Stamina
   * knocks out the Offensive brawler and hits Health in full; otherwise
   * Defence absorbs part of it and Stamina drops to the Opponent's value.
   */
  takeAttack(opponentValue: number): void {
    if (opponentValue >= this.getStamina()) {
      this.setStamina(0);
      this.setDefence(0);
      this.setHealth(this.getHealth() - opponentValue);
    } else {
      const damage = Math.max(0, opponentValue - this.getDefence());

      this.setHealth(this.getHealth() - damage);
      this.setStamina(opponentValue);
    }
    /**
     * If canHeal is false, reset it to true
     */
    if (!this.getCanHeal()) {
      this.setCanHeal(true);
    }
  }
}
