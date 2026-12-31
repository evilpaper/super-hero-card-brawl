import GameCard from "../game/card";
import Card from "./card";
import { DisplayObject } from "./scene";

/**
 * The unplayed Tile the meter should preview, if any. A Tile in the hand
 * wins, because a drag stops the card counting as under the pointer. Hearts,
 * Opponents, and already played cards are ignored.
 */
export default function selectedTile(
  objects: Iterable<DisplayObject>,
): GameCard | null {
  let hovered: GameCard | null = null;

  for (const object of objects) {
    if (!(object instanceof Card)) {
      continue;
    }

    const card = object.getCard();

    if (card.getPlayed() || card.getSuit() !== "♦︎") {
      continue;
    }

    if (object.isGrabbed()) {
      return card;
    }

    if (object.isPointerOver()) {
      hovered = card;
    }
  }

  return hovered;
}
