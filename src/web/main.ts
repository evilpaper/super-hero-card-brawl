import Game, { BLACK_TEAM_FULL_HEALTH } from "../game/game";
import { RED_TEAM_FULL_HEALTH } from "../game/player";
import Loop from "./loop";
import Scene from "./scene";
import Card from "./card";
import Dealer from "./dealer";
import Input from "./input";
import Hud from "./hud";
import HealthBar from "./health-bar";
import Stats from "./stats";
import Script from "./script";
import Slots from "./slots";
import Title from "./title";
import KnockedOut from "./knocked-out";
import Victory, { reachedVictory } from "./victory";
import SlipPast from "./slip-past";

/**
 * Faces the card renderer paints with. They are loaded before the first frame
 * because canvas text does not update itself when a font arrives later.
 *
 * The weight must match each @font-face rule, or load() will not find the face.
 */
const FONTS = [
  '16px "Whyte Inktrap Book"',
  '16px "Whyte Inktrap Regular"',
  'bold 16px "Whyte Inktrap Heavy"',
];

/**
 * A missing font must not block the game. Canvas falls back to sans-serif,
 * which stays readable if a custom face never arrives.
 */
function loadFonts() {
  return Promise.all(
    FONTS.map((font) => document.fonts.load(font).catch(() => [])),
  );
}

/**
 * The page owns both elements. The lower canvas catches clicks and paints
 * the title and the endings. The upper one is transparent and paints only
 * the Wave, above the HUD. Each context is taken once.
 */
const canvas = document.querySelector<HTMLCanvasElement>(".canvas")!;
const cards = document.querySelector<HTMLCanvasElement>(".cards")!;

const ctx = canvas.getContext("2d")!;
const cardsCtx = cards.getContext("2d")!;

/**
 * Layout size in CSS pixels. Centering and drawing use these rather than the
 * backing-store size, so a high-DPI screen does not move where things sit.
 */
let width = 0;
let height = 0;

/**
 * The backing store is in device pixels and the window is in CSS pixels.
 * Both surfaces cover the window and share one scale, so a card drawn above
 * the HUD sits on the same pixel it would on the table. Otherwise a dragged
 * card would jump, or be clipped at the edge of a smaller canvas.
 */
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  sizeSurface(canvas, ctx, dpr);
  sizeSurface(cards, cardsCtx, dpr);
}

/**
 * Assigning width clears the context transform, so the scale is set after.
 * Inline position from an older layout is cleared so the canvas stays full window.
 */
function sizeSurface(
  surface: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  dpr: number,
) {
  surface.style.left = "";
  surface.style.top = "";
  surface.style.width = "";
  surface.style.height = "";
  surface.width = Math.round(width * dpr);
  surface.height = Math.round(height * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/**
 * Rules and the dealt Wave live here, apart from sprites. start() shuffles
 * and draws the opening Wave so the scene has real cards to show.
 */
const game = new Game();

game.start();

/**
 * What is on screen, separate from the game model, and the Slots that decide
 * where the current Wave's cards sit.
 */
const scene = new Scene();
const slots = new Slots();

/**
 * Scripted moments, like a Wave change, run here one timed step at a time.
 */
const script = new Script();

/**
 * Cold-start title only. Dismissed by the first click or key.
 */
const title = new Title();

/**
 * DOM chrome over the canvas: both teams' Health bars above the card row,
 * with the Red team's Defence and Stamina under its bar, Slip past under the
 * left of the row, Restart under the right once the Brawl ends.
 */
const hud = new Hud(document.querySelector(".hud__status")!);
const redTeamHealth = new HealthBar(
  document.querySelector(".health-bar--red-team")!,
  RED_TEAM_FULL_HEALTH,
);
const blackTeamHealth = new HealthBar(
  document.querySelector(".health-bar--black-team")!,
  BLACK_TEAM_FULL_HEALTH,
);
const stats = new Stats(document.querySelector(".stats")!);
const restart = document.querySelector<HTMLButtonElement>(".restart")!;
const knockedOut = new KnockedOut(restart);
const victory = new Victory(restart);
const slipPast = new SlipPast(
  document.querySelector<HTMLButtonElement>(".slip-past")!,
);

window.addEventListener("resize", () => {
  resizeCanvas();
  slots.layout(width, height);
  title.layout(width, height);
  hud.layout(width, height);
  knockedOut.layout(width, height);
  victory.layout(width, height);
  slipPast.layout(width, height);
});

resizeCanvas();
slots.layout(width, height);
title.layout(width, height);
hud.layout(width, height);
knockedOut.layout(width, height);
victory.layout(width, height);
slipPast.layout(width, height);

/**
 * What a tap means. Input only reports which object was tapped; turning that
 * into a Game command happens here. The card flips by itself once the game
 * marks it played. Knocked out or Victory locks play immediately; otherwise
 * a complete Wave brings on the next one. Knocked out wins when the last
 * Opponent also drops Health to zero.
 */
const input = new Input(
  scene,
  (object) => {
    if (object instanceof Card) {
      game.playCard(object.getCard());

      if (game.player.getHealth() <= 0) {
        input.lock();
        slipPast.hide();
        knockedOut.show();
        return;
      }

      if (reachedVictory(game)) {
        input.lock();
        slipPast.hide();
        victory.show();
        return;
      }

      if (game.wave.isComplete()) {
        dealer.nextWave();
      }
    }
  },
  {
    grab(object) {
      if (object instanceof Card) {
        slots.grab(object);
      }
    },
    move(object, x, y) {
      if (object instanceof Card) {
        slots.drag(object, x, y);
      }
    },
    drop(object) {
      if (object instanceof Card) {
        slots.drop(object);
      }
    },
  },
);

input.listen(canvas);
title.listen(canvas, () => {
  input.unlock();
  hud.show();
  slipPast.show();
});

const dealer = new Dealer(game, scene, slots, script, input);

knockedOut.listen(() => {
  knockedOut.hide();
  slipPast.show();
  dealer.restart();
});

victory.listen(() => {
  victory.hide();
  slipPast.show();
  dealer.restart();
});

slipPast.listen(() => {
  dealer.slipPast();
});

/**
 * Springs and script steps advance by elapsed seconds rather than by frames,
 * so a slow frame does not change how far a card moves. The script runs
 * first, so a target it sets is chased in the same frame.
 */
function update(dt: number) {
  script.update(dt);
  scene.update(dt);
  redTeamHealth.sync(game.player.getHealth());
  redTeamHealth.update(dt);
  blackTeamHealth.sync(game.getBlackTeamHealth());
  blackTeamHealth.update(dt);
  stats.sync(game.player);
  stats.update(dt);
  slipPast.sync(game.player.getCanSlipPast() && !input.isLocked());
  syncCover();
}

/**
 * The title and the endings cover the cards. The HUD then sits above that
 * dim. During play the cards sit above the HUD.
 */
function syncCover() {
  const covered =
    title.isShowing() || knockedOut.isShowing() || victory.isShowing();
  document.body.classList.toggle("is-covered", covered);
}

/**
 * The card canvas is cleared, not filled, so the page shows through around
 * the cards. The full-window canvas is cleared the same way and then paints
 * only the title or an ending. The HUD and Restart live in the DOM.
 */
function draw() {
  ctx.clearRect(0, 0, width, height);
  knockedOut.draw(ctx);
  victory.draw(ctx);
  title.draw(ctx);

  cardsCtx.clearRect(0, 0, width, height);
  scene.draw(cardsCtx);
}

/**
 * Update moves what is on screen (springs, timers) and draw writes pixels, so
 * drawing never changes what it is drawing. Neither applies the rules: Game
 * commands are called when the player acts or when an animation finishes.
 */
const loop = new Loop(update, draw);

/**
 * The loop waits for the fonts so the first frame uses the real faces.
 * The opening Wave deals under the title; input stays locked until dismiss.
 */
loadFonts().then(() => {
  dealer.dealOpeningWave(false);
  loop.start();
});
