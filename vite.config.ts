import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Connect, type Plugin } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

/**
 * cards/index.html is the catalog. This serves it at /cards as well as
 * /cards/, so the address can be typed without a trailing slash.
 */
function cardsPage(): Plugin {
  const serveCards: Connect.NextHandleFunction = (req, _res, next) => {
    const path = req.url?.split("?")[0];
    if (path === "/superherocardbrawl/cards") {
      req.url = "/superherocardbrawl/cards/index.html";
    }
    next();
  };

  return {
    name: "cards-page",
    configureServer(server) {
      server.middlewares.use(serveCards);
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveCards);
    },
  };
}

export default defineConfig({
  /**
   * Vite by default assumes that our project will be served from the root (/) of the server.
   * Since we serve it from a subdirectory (e.g., ourdomain.com/superherocardbrawl),
   * the paths to assets like images, CSS, and JavaScript files may break if we don't specify the exact base.
   * */
  base: "/superherocardbrawl/", // Replace with subdirectory if any
  plugins: [cardsPage()],
  /**
   * The game and the card catalog are separate pages. MPA mode keeps a
   * visit to /cards from falling through to the game.
   */
  appType: "mpa",
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, "index.html"),
        cards: resolve(root, "cards/index.html"),
      },
    },
  },
});
