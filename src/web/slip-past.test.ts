import { expect, test } from "vitest";
import { frame } from "./frame";
import KnockedOut from "./knocked-out";
import SlipPast from "./slip-past";

/**
 * A button stand-in. Tests run in node, where there is no document.
 */
function pill() {
  const listeners: Array<() => void> = [];
  let hidden = false;
  let disabled = false;

  return {
    get hidden() {
      return hidden;
    },
    set hidden(value: boolean) {
      hidden = value;
    },
    get disabled() {
      return disabled;
    },
    set disabled(value: boolean) {
      disabled = value;
    },
    style: {
      left: "",
      top: "",
      width: "",
      height: "",
      fontSize: "",
      borderWidth: "",
    },
    addEventListener(_type: "click", listener: () => void) {
      listeners.push(listener);
    },
    click() {
      if (disabled || hidden) {
        return;
      }

      for (const listener of listeners) {
        listener();
      }
    },
  };
}

test("Slip past starts hidden", () => {
  const button = pill();
  const slipPast = new SlipPast(button as unknown as HTMLButtonElement);

  expect(slipPast.isShowing()).toBe(false);
  expect(button.hidden).toBe(true);

  slipPast.show();

  expect(slipPast.isShowing()).toBe(true);
  expect(button.hidden).toBe(false);

  slipPast.hide();

  expect(button.hidden).toBe(true);
});

test("Slip past is enabled only when the rules allow it", () => {
  const button = pill();
  const slipPast = new SlipPast(button as unknown as HTMLButtonElement);
  slipPast.show();

  slipPast.sync(false);
  expect(button.disabled).toBe(true);

  slipPast.sync(true);
  expect(button.disabled).toBe(false);

  slipPast.sync(false);
  expect(button.disabled).toBe(true);
});

test("Slip past sits on Restart's line, at the left of the card frame", () => {
  const slipButton = pill();
  const restartButton = pill();
  const slipPast = new SlipPast(slipButton as unknown as HTMLButtonElement);
  const knockedOut = new KnockedOut(
    restartButton as unknown as HTMLButtonElement,
  );
  const width = 1400;
  const height = 800;

  slipPast.layout(width, height);
  knockedOut.layout(width, height);

  const box = frame(width, height);

  expect(slipButton.style.left).toBe(`${box.left}px`);
  expect(slipButton.style.top).toBe(restartButton.style.top);
  expect(slipButton.style.height).toBe(restartButton.style.height);
  expect(slipButton.style.fontSize).toBe(restartButton.style.fontSize);
  expect(slipButton.style.borderWidth).toBe(restartButton.style.borderWidth);
});

test("Slip past click is delivered only while shown and enabled", () => {
  const button = pill();
  const slipPast = new SlipPast(button as unknown as HTMLButtonElement);
  let slips = 0;

  slipPast.listen(() => {
    slips += 1;
  });

  button.click();
  expect(slips).toBe(0);

  slipPast.show();
  slipPast.sync(false);
  button.click();
  expect(slips).toBe(0);

  slipPast.sync(true);
  button.click();
  expect(slips).toBe(1);

  slipPast.hide();
  button.click();
  expect(slips).toBe(1);
});
