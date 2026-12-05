import heartUrl from "../assets/images/icons/heart.svg";
import tileUrl from "../assets/images/icons/tile.svg";
import Player from "../game/player";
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
 * card row. Layout follows the Slots; values are written whenever the player
 * changes, so the chrome never has to paint with the canvas.
 */
export default class Stats {
  private root: HTMLElement;
  private health: HTMLElement;
  private defence: HTMLElement;
  private stamina: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
    this.health = valueNode(root, "health");
    this.defence = valueNode(root, "defence");
    this.stamina = valueNode(root, "stamina");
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
   * Writes the three numbers from the player. Safe to call every frame; the
   * DOM only updates when a value changes.
   */
  sync(player: Player): void {
    setValue(this.health, player.getHealth());
    setValue(this.defence, player.getDefence());
    setValue(this.stamina, player.getStamina());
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

function setValue(node: HTMLElement, value: number): void {
  const next = String(value);

  if (node.textContent !== next) {
    node.textContent = next;
  }
}
