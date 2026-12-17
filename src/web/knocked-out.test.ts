import { expect, test } from "vitest";
import { frame } from "./frame";
import KnockedOut from "./knocked-out";

/**
 * Gap under the card row. Matches the constant in knocked-out.ts.
 */
const BUTTON_GAP = 20;

/**
 * Fake text width: every character is 20 pixels wide, whatever the font.
 */
const measureText = (text: string) => ({ width: text.length * 20 });

/**
 * A button stand-in. Tests run in node, where there is no document.
 */
function restartButton() {
  const listeners: Array<() => void> = [];
  let hidden = true;

  return {
    get hidden() {
      return hidden;
    },
    set hidden(value: boolean) {
      hidden = value;
    },
    style: {
      right: "",
      top: "",
    },
    addEventListener(_type: "click", listener: () => void) {
      listeners.push(listener);
    },
    focus() {},
    click() {
      for (const listener of listeners) {
        listener();
      }
    },
  };
}

test("KnockedOut is hidden until show", () => {
  const button = restartButton();
  const knockedOut = new KnockedOut(button as unknown as HTMLButtonElement);
  knockedOut.layout(1400, 800);

  expect(knockedOut.isShowing()).toBe(false);
  expect(button.hidden).toBe(true);

  knockedOut.show();

  expect(knockedOut.isShowing()).toBe(true);
  expect(button.hidden).toBe(false);

  knockedOut.hide();

  expect(knockedOut.isShowing()).toBe(false);
  expect(button.hidden).toBe(true);
});

test("draw is a no-op while hidden", () => {
  const knockedOut = new KnockedOut(
    restartButton() as unknown as HTMLButtonElement,
  );
  knockedOut.layout(1400, 800);

  const calls: string[] = [];
  const ctx = {
    fillRect: () => calls.push("fill"),
    fillText: () => calls.push("text"),
    measureText,
    fillStyle: "",
    font: "",
    textAlign: "left",
    textBaseline: "top",
  } as unknown as CanvasRenderingContext2D;

  knockedOut.draw(ctx);

  expect(calls).toEqual([]);
});

test("draw dims the table and paints the loss line while showing", () => {
  const knockedOut = new KnockedOut(
    restartButton() as unknown as HTMLButtonElement,
  );
  knockedOut.layout(1400, 800);
  knockedOut.show();

  const texts: string[] = [];
  const ctx = {
    fillRect: () => {},
    fillText: (text: string) => texts.push(text),
    measureText,
    fillStyle: "",
    font: "",
    textAlign: "left",
    textBaseline: "top",
  } as unknown as CanvasRenderingContext2D;

  knockedOut.draw(ctx);

  expect(texts).toEqual(["Ouch, you are knocked out!"]);
});

test("on a narrow screen the loss line wraps into a block centred on the canvas", () => {
  const knockedOut = new KnockedOut(
    restartButton() as unknown as HTMLButtonElement,
  );
  const width = 375;
  const height = 700;
  knockedOut.layout(width, height);
  knockedOut.show();

  const lines: Array<{ text: string; x: number; y: number }> = [];
  const ctx = {
    fillRect: () => {},
    fillText: (text: string, x: number, y: number) =>
      lines.push({ text, x, y }),
    measureText,
    fillStyle: "",
    font: "",
    textAlign: "left",
    textBaseline: "top",
  } as unknown as CanvasRenderingContext2D;

  knockedOut.draw(ctx);

  expect(lines.map((line) => line.text)).toEqual([
    "Ouch, you are",
    "knocked out!",
  ]);
  expect(lines.every((line) => line.x === width / 2)).toBe(true);
  expect(lines[0].y).toBeLessThan(height / 2);
  expect((lines[0].y + lines[1].y) / 2).toBe(height / 2);
});

test("Restart sits under the right of the card frame", () => {
  const button = restartButton();
  const knockedOut = new KnockedOut(button as unknown as HTMLButtonElement);
  const width = 1400;
  const height = 800;

  knockedOut.layout(width, height);

  const box = frame(width, height);

  expect(button.style.right).toBe(`${width - box.right}px`);
  expect(button.style.top).toBe(`${box.bottom + BUTTON_GAP * box.scale}px`);
});

test("Restart click is delivered only while showing", () => {
  const button = restartButton();
  const knockedOut = new KnockedOut(button as unknown as HTMLButtonElement);
  let restarts = 0;

  knockedOut.listen(() => {
    restarts += 1;
  });

  button.click();
  expect(restarts).toBe(0);

  knockedOut.show();
  button.click();
  expect(restarts).toBe(1);

  knockedOut.hide();
  button.click();
  expect(restarts).toBe(1);
});
