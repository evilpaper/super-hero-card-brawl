import heartUrl from "../assets/images/icons/heart.svg";
import tileUrl from "../assets/images/icons/tile.svg";
import Player from "../game/player";
import Count from "./count";
import { frame } from "./frame";

/**
 * Gap between the card tops and the bottom of the stats, in CSS pixels at
 * full card scale.
 */
const STAT_GAP = 28;

const ICONS: Record<string, string> = {
  heart: heartUrl,
  tile: tileUrl,
};

/**
 * The player's Health, Defence and Stamina as DOM text above the left of the
 * card row. Layout follows the Slots. Each number is a Count that eases to
 * the player value when it changes.
 */
export default class Stats {
  private root: HTMLElement;
  private healthNode: HTMLElement;
  private defenceNode: HTMLElement;
  private staminaNode: HTMLElement;
  private health: Count;
  private defence: Count;
  private stamina: Count;

  constructor(root: HTMLElement) {
    this.root = root;
    this.healthNode = valueNode(root, "health");
    this.defenceNode = valueNode(root, "defence");
    this.staminaNode = valueNode(root, "stamina");
    this.health = new Count(readNumber(this.healthNode));
    this.defence = new Count(readNumber(this.defenceNode));
    this.stamina = new Count(readNumber(this.staminaNode));
    wireIcons(root);
  }

  /**
   * Pins the stats to the top-left of the card frame.
   */
  layout(width: number, height: number): void {
    if (width <= 0 || height <= 0) {
      return;
    }

    const box = frame(width, height);
    const style = this.root.style;

    style.left = `${box.left}px`;
    style.bottom = `${height - box.top + STAT_GAP * box.scale}px`;
    style.fontSize = `${Math.max(12, Math.round(14 * box.scale))}px`;
  }

  /**
   * Points each Count at the player's current numbers. The visible digits
   * catch up in update().
   */
  sync(player: Player): void {
    this.health.setTarget(player.getHealth());
    this.defence.setTarget(player.getDefence());
    this.stamina.setTarget(player.getStamina());
  }

  /**
   * Advances the counts and writes whole numbers into the DOM.
   */
  update(dt: number): void {
    this.health.update(dt);
    this.defence.update(dt);
    this.stamina.update(dt);

    writeNumber(this.healthNode, this.health.getDisplay());
    writeNumber(this.defenceNode, this.defence.getDisplay());
    writeNumber(this.staminaNode, this.stamina.getDisplay());
  }

  show(): void {
    this.root.hidden = false;
  }

  hide(): void {
    this.root.hidden = true;
  }
}

function valueNode(root: HTMLElement, name: string): HTMLElement {
  const node = root.querySelector<HTMLElement>(`[data-stat="${name}"] .stat__value`);

  if (!node) {
    throw new Error(`Missing stats value for ${name}`);
  }

  return node;
}

function wireIcons(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>("[data-icon]").forEach((icon) => {
    const key = icon.dataset.icon;
    const src = key ? ICONS[key] : undefined;

    if (src) {
      icon.style.setProperty("--stat-icon", `url("${src}")`);
    }
  });
}

function readNumber(node: HTMLElement): number {
  return Number(node.textContent) || 0;
}

function writeNumber(node: HTMLElement, value: number): void {
  const next = String(value);

  if (node.textContent !== next) {
    node.textContent = next;
  }
}
