import Player from "../game/player";
import Count from "./count";

/**
 * The Red team's Defence and Stamina, as the player sees them, in DOM text
 * under the Red team's Health bar. Each number is a Count that eases to the
 * player value when it changes.
 */
export default class Stats {
  private defenceNode: HTMLElement;
  private staminaNode: HTMLElement;
  private defence: Count;
  private stamina: Count;

  constructor(root: HTMLElement) {
    this.defenceNode = valueNode(root, "defence");
    this.staminaNode = valueNode(root, "stamina");
    this.defence = new Count(readNumber(this.defenceNode));
    this.stamina = new Count(readNumber(this.staminaNode));
  }

  /**
   * Points each Count at the player's current numbers. The visible digits
   * catch up in update().
   */
  sync(player: Player): void {
    this.defence.setTarget(player.getDefence());
    this.stamina.setTarget(player.getStamina());
  }

  /**
   * Advances the counts and writes whole numbers into the DOM.
   */
  update(dt: number): void {
    this.defence.update(dt);
    this.stamina.update(dt);

    writeNumber(this.defenceNode, this.defence.getDisplay());
    writeNumber(this.staminaNode, this.stamina.getDisplay());
  }
}

function valueNode(root: HTMLElement, name: string): HTMLElement {
  const node = root.querySelector<HTMLElement>(`[data-stat="${name}"] .stat__value`);

  if (!node) {
    throw new Error(`Missing stats value for ${name}`);
  }

  return node;
}

function readNumber(node: HTMLElement): number {
  return Number(node.textContent) || 0;
}

/**
 * Two digits, so 0 through 9 occupy the same width as 10 through 22.
 */
function writeNumber(node: HTMLElement, value: number): void {
  const next = String(value).padStart(2, "0");

  if (node.textContent !== next) {
    node.textContent = next;
  }
}
