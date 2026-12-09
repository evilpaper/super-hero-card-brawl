# Super Hero Card Brawl

![Image from the project](./public/cover-image.png)

A Donsol-style card game featuring characters from Capcom's fighting franchises. Fully responsive and playable on any device.

This is a non-commercial personal project. Made for fun! [Play it here](https://evilpaper.com/superherocardbrawl/)

Donsol was originally created by John Eternal—or so it seems. [Read the story here](https://boingboing.net/2015/04/16/the-clone-that-wasnt.html). I encountered it through Hundred Rabbits awesome version. [Donsol](https://100r.co/site/donsol.html)

## About this project

This project leverages TypeScript and Vite to deliver a robust and highly maintainable codebase for a browser-based game. The design philosophy centers on keeping the core game logic well-structured, with a strong emphasis on separation of concerns.

The architecture is modular, with key components such as Game, Player, Deck, and Board split into distinct, reusable modules. Each class adheres to the single responsibility principle, making the code easy to navigate, extend, and debug. The intention has been to keep class properties private and only accessed with getters and setters.

The game is drawn with Canvas 2D and a hand-rolled game loop, with no runtime dependencies. The loop follows the LÖVE model: `update(dt)` changes state, `draw()` renders it, objects are drawn from a flat depth-sorted list, and motion comes from springs chasing targets. The renderer reads game state and calls game commands, but never changes the rules. Rules live in `src/game`; the browser host lives in `src/web`. See [`docs/adr/`](./docs/adr/) for the reasoning, [`CONTEXT.md`](./CONTEXT.md) for the game's vocabulary, and [`docs/how-to-play.md`](./docs/how-to-play.md) for the rules.

TypeScript is a cornerstone of the project, providing type safety that catches issues during compile time, significantly reducing runtime bugs, a critical feature for a game with complex state management.

Testing is another key aspect of this project. Using Vitest, the codebase is equipped with unit tests covering core functionality like player actions and deck operations. These tests not only ensure the game behaves as expected but also act as a safeguard against regressions as new features are introduced.

## Cards above the stats and buttons

The stats, Slip past, and Restart are DOM, so they stay text and the buttons stay clickable. The cards are pixels on a canvas. A canvas is one bitmap: a card drawn inside it cannot rise above a DOM layer that covers that canvas. The stats have to stay readable, the buttons have to take clicks, and a dragged card has to cross the whole window in front of both.

Two full-window canvases share the window. The lower one catches the pointer and paints the title and the endings. The upper one paints only the cards. It is transparent, ignores the pointer, and sits above the HUD, so a dragged card covers the stats and the buttons and is not cut off at the row. Clicks fall through to the pills. While the title or an ending is showing, the upper canvas drops behind the dim and the HUD moves above it, so Health and Restart stay readable.

One canvas under the HUD puts every drag underneath the stats. Raising that same canvas hides the buttons, because it is a full-window rectangle. A second canvas for the grabbed card only leaves a hovering card underneath. A canvas the size of the card row clips a drag at the edge of the row. The full reasoning is [ADR 0003](./docs/adr/0003-cards-paint-above-the-hud.md).

## Built with

- pnpm
- TypeScript
- Vite
- Canvas 2D (no runtime dependencies)

## Running Locally

The project is using `pnpm` as the package manager. It's like `npm`, but results in fewer `node_modules` saved to disk.

[Install `pnpm` globally](https://pnpm.io/installation).

### Install Dependencies

```sh
# Installs all dependencies
pnpm install
```

### Run locally

```sh
# Run a local dev server
pnpm dev
```

## Run tests

```sh
# Run tests
pnpm test
```

## Run type check

```sh
# Run type check
pnpm type-check
```

## Build for production

```sh
# Build the project for production deployment
pnpm build
```

The build process will generate optimized production files in the `dist` directory, ready for deployment to any static hosting service.

## Contributions

Changes and improvements are more than welcome! Feel free to fork and open a pull request. Please make your changes in a specific branch and request to pull into master! If you can, please make sure the game fully works before sending the PR, as that will help speed up the process.

## Licensing

You are welcome to do whatever you want with the code. The code is licensed under the MIT license.

The graphical assets (images) are owned by Capcom Co.,Ltd. etc. All rights reserved. I bet!

Title font is [Single Fighter](https://www.dafont.com/single-fighter.font)
