import { test, expect, describe } from "vitest";
import Player from "./player";

test("The Red team starts with full Health and no Defence or Stamina", () => {
  const player = new Player();

  expect(player.getHealth()).toBe(21);
  expect(player.getDefence()).toBe(0);
  expect(player.getStamina()).toBe(0);
});

test("A Defensive brawler (♥︎) restores Health up to a cap of 21", () => {
  const player = new Player();

  /**
   * Set initial health to a value less than 21
   */
  player.setHealth(18);

  /**
   * Play defensive brawler
   */
  player.playDefensiveBrawler(5);

  /**
   * Check that health does not exceed 21. 18 + 5 equal 23 but we should cap at 21
   */
  expect(player.getHealth()).toBe(21);

  /**
   * Play a Defensive brawler when Health is already full
   */
  player.playDefensiveBrawler(3);

  /**
   * Check that health still remain at highest value and not higher
   */
  expect(player.getHealth()).toBe(21);
});

test("A Defensive brawler (♥︎) right after another has no effect", () => {
  const player = new Player();

  /**
   * Set initial health to a value less than 21
   */
  player.setHealth(10);

  /**
   * Play a Defensive brawler worth 5
   */
  player.playDefensiveBrawler(5);

  /**
   * Play another Defensive brawler right after the first, worth 4
   */
  player.playDefensiveBrawler(4);

  /**
   * Check that the second Defensive brawler had no effect
   */
  expect(player.getHealth()).toBe(15);
});

test("A third Defensive brawler (♥︎) in a row also has no effect", () => {
  const player = new Player();

  player.setHealth(10);
  player.playDefensiveBrawler(5);
  player.playDefensiveBrawler(4);
  player.playDefensiveBrawler(3);

  expect(player.getHealth()).toBe(15);
});

test("A Defensive brawler (♥︎) after an Offensive brawler (♦︎) restores Health again", () => {
  const player = new Player();

  player.setHealth(8);
  player.playDefensiveBrawler(3);
  player.playDefensiveBrawler(4);
  expect(player.getHealth()).toBe(11);

  player.playOffensiveBrawler(7);
  player.playDefensiveBrawler(4);

  expect(player.getHealth()).toBe(15);
});

test("A Defensive brawler (♥︎) after an Opponent's attack restores Health again", () => {
  const player = new Player();

  player.setHealth(10);
  player.playDefensiveBrawler(4);
  player.playDefensiveBrawler(3);
  expect(player.getHealth()).toBe(14);

  player.takeAttack(1);
  player.playDefensiveBrawler(3);

  expect(player.getHealth()).toBe(16);
});

test("An Offensive brawler (♦︎) sets Defence to its value", () => {
  const player = new Player();

  player.playOffensiveBrawler(9);

  expect(player.getDefence()).toBe(9);
});

test("An Offensive brawler (♦︎) refreshes Stamina to 22", () => {
  const player = new Player();

  player.playOffensiveBrawler(9);

  expect(player.getStamina()).toBe(22);
});

describe("Taking an Opponent's attack", () => {
  test("if opponent's value is lower than stamina, reduce stamina same value as opponent", () => {
    const player = new Player();

    player.playOffensiveBrawler(10);
    player.takeAttack(5);

    expect(player.getStamina()).toBe(5);
  });

  test("if opponent's value is higher than or equal to stamina, reset stamina and defence to 0 and reduce health by opponent value", () => {
    const player = new Player();

    /**
     * Sets stamina to 22
     */
    player.playOffensiveBrawler(5);
    /**
     * Sets stamina to 5
     */
    player.takeAttack(5);
    player.takeAttack(10);

    expect(player.getStamina()).toBe(0);
    expect(player.getDefence()).toBe(0);
    expect(player.getHealth()).toBe(11);

    /**
     * Sets stamina to 22
     */
    player.playOffensiveBrawler(4);
    /**
     * Sets stamina to 4
     */
    player.takeAttack(4);
    player.takeAttack(4);

    expect(player.getStamina()).toBe(0);
    expect(player.getDefence()).toBe(0);
    expect(player.getHealth()).toBe(7);
  });

  test("if opponent's value is lower than stamina but higher than defence, deal damage equal to difference between defence and opponent", () => {
    const player = new Player();

    player.playOffensiveBrawler(5);
    player.takeAttack(6);

    expect(player.getHealth()).toBe(20);
  });
});
