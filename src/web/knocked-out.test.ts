import { expect, test } from "vitest";
import { frame } from "./frame";
import KnockedOut from "./knocked-out";

/**
 * Gap under the card row. Matches the constant in knocked-out.ts.
 */
const BUTTON_GAP = 20;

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
    fillStyle: "",
    font: "",
    textAlign: "left",
    textBaseline: "top",
  } as unknown as CanvasRenderingContext2D;

  knockedOut.draw(ctx);

  expect(texts).toEqual(["Ouch, you are knocked out!"]);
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
