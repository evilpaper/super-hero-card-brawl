import Deck from "../game/deck";
import type GameCard from "../game/card";
import type { Suit } from "../game/card.types";
import { SUIT_NAME, cardsBySuit } from "./catalog";
import type { SuitShelf } from "./catalog";
import { paintCard } from "./paint";

/**
 * Admin catalog of every card. Open /superherocardbrawl/cards directly.
 * Nothing in the game links here, and this page never starts the loop.
 */
const RED_SUITS: Suit[] = ["♥︎", "♦︎"];

const painted: { canvas: HTMLCanvasElement; card: GameCard }[] = [];

const root = document.querySelector<HTMLElement>("#suits");

if (root) {
  const shelves = cardsBySuit(new Deck().getCards());

  if (shelves.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No cards.";
    root.append(empty);
  } else {
    for (const shelf of shelves) {
      root.append(renderSuit(shelf));
    }
    requestAnimationFrame(paintAll);
    window.addEventListener("resize", paintAll);
  }
}

function renderSuit(shelf: SuitShelf): HTMLElement {
  const section = document.createElement("section");
  section.className = "suit";

  const heading = document.createElement("h2");
  const symbol = document.createElement("span");
  symbol.setAttribute("aria-hidden", "true");
  symbol.textContent = shelf.suit;
  heading.append(symbol, document.createTextNode(SUIT_NAME[shelf.suit]));
  if (RED_SUITS.includes(shelf.suit)) {
    heading.classList.add("is-red");
  }

  const list = document.createElement("ul");
  list.className = "suit__cards";
  for (const card of shelf.cards) {
    list.append(renderCard(card));
  }

  section.append(heading, list);
  return section;
}

function renderCard(card: GameCard): HTMLLIElement {
  const item = document.createElement("li");
  const figure = document.createElement("figure");
  figure.className = "card";

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");

  const caption = document.createElement("figcaption");
  caption.textContent = card.getName();

  figure.append(canvas, caption);
  item.append(figure);
  painted.push({ canvas, card });
  return item;
}

function paintAll(): void {
  for (const entry of painted) {
    paintCard(entry.canvas, entry.card);
  }
}
