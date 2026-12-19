import { expect, test } from "vitest";
import { CARD_WIDTH } from "./card";
import { frame } from "./frame";
import Hud, { HUD_GAP } from "./hud";

/**
 * A HUD stand-in with the same shape as the markup in index.html.
 */
function hudRoot() {
  const properties: Record<string, string> = {};

  const root = {
    hidden: true,
    style: {
      left: "",
      right: "",
      bottom: "",
      setProperty(name: string, value: string) {
        properties[name] = value;
      },
    },
  };

  return { root, properties };
}

test("The HUD spans the card row and sits above it", () => {
  const { root, properties } = hudRoot();
  const hud = new Hud(root as unknown as HTMLElement);
  const width = 1400;
  const height = 800;
  const box = frame(width, height);

  hud.layout(width, height);

  expect(root.style.left).toBe(`${box.left}px`);
  expect(root.style.right).toBe(`${width - box.right}px`);
  expect(root.style.bottom).toBe(
    `${height - box.top + HUD_GAP * box.scale}px`,
  );
  expect(properties["--card-width"]).toBe(`${CARD_WIDTH * box.scale}px`);
});

test("The HUD show and hide toggle the root", () => {
  const { root } = hudRoot();
  const hud = new Hud(root as unknown as HTMLElement);

  hud.show();
  expect(root.hidden).toBe(false);

  hud.hide();
  expect(root.hidden).toBe(true);
});
