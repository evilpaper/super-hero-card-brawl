import GameCard from "../game/card";
import Game, { BLACK_TEAM_FULL_HEALTH } from "../game/game";
import { RED_TEAM_FULL_HEALTH } from "../game/player";
import Bar from "./bar";
import { CARD_WIDTH } from "./card";
import { frame } from "./frame";
import Stats from "./stats";

/**
 * Gap between the card tops and the bottom of the HUD, in CSS pixels at
 * full card scale.
 */
export const HUD_GAP = 28;

/**
 * The teams' readouts above the card row: both Health bars on one line, and
 * the Red team's Defence and Stamina meter under its bar. The HUD finds
 * those nodes, pins the block across the card row, and tells CSS how wide a
 * card is. The grid in style.css places everything inside. Each frame it
 * reads the Brawl and ticks the bars and the meter.
 */
export default class Hud {
  private root: HTMLElement;
  private redTeamHealth: Bar;
  private blackTeamHealth: Bar;
  private stats: Stats;

  constructor(root: HTMLElement) {
    this.root = root;
    this.redTeamHealth = new Bar(
      child(root, ".health-bar--red-team"),
      RED_TEAM_FULL_HEALTH,
    );
    this.blackTeamHealth = new Bar(
      child(root, ".health-bar--black-team"),
      BLACK_TEAM_FULL_HEALTH,
    );
    this.stats = new Stats(child(root, ".stats"));
  }

  /**
   * Spans the card frame and sits just above it. The block is pinned by its
   * bottom edge, so taller text pushes the bars up, away from the cards.
   */
  layout(width: number, height: number): void {
    if (width <= 0 || height <= 0) {
      return;
    }

    const box = frame(width, height);
    const style = this.root.style;

    style.left = `${box.left}px`;
    style.right = `${width - box.right}px`;
    style.bottom = `${height - box.top + HUD_GAP * box.scale}px`;
    style.setProperty("--card-width", `${CARD_WIDTH * box.scale}px`);
  }

  /**
   * Points the Health bars and the Defence and Stamina meter at the Brawl.
   * An unplayed Tile under the pointer or in the hand is previewed instead
   * of the live Defence and Stamina. The fills and digits catch up in
   * update().
   */
  sync(game: Game, tile: GameCard | null = null): void {
    this.redTeamHealth.sync(game.player.getHealth());
    this.blackTeamHealth.sync(game.getBlackTeamHealth());
    this.stats.sync(game.player, tile);
  }

  /**
   * Advances the Health bars and the Defence and Stamina row.
   */
  update(dt: number): void {
    this.redTeamHealth.update(dt);
    this.blackTeamHealth.update(dt);
    this.stats.update(dt);
  }

  show(): void {
    this.root.hidden = false;
  }

  hide(): void {
    this.root.hidden = true;
  }
}

function child(root: HTMLElement, selector: string): HTMLElement {
  const node = root.querySelector<HTMLElement>(selector);

  if (!node) {
    throw new Error(`Missing HUD node for ${selector}`);
  }

  return node;
}
