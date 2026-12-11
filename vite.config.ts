import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Connect, type Plugin } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

/**
 * Asset URLs are prefixed with this path. Locally the game is served from
 * /superherocardbrawl/. The Pages workflow sets PAGES_BASE so the published
 * build matches /super-hero-card-brawl/ on github.io.
 */
const base = process.env.PAGES_BASE ?? "/";

/**
 * cards/index.html is the catalog. This serves it at /cards as well as
 * /cards/, so the address can be typed without a trailing slash.
 */
function cardsPage(publicBase: string): Plugin {
  const cardsPath = `${publicBase.replace(/\/$/, "")}/cards`;
  const serveCards: Connect.NextHandleFunction = (req, _res, next) => {
    const path = req.url?.split("?")[0];
    if (path === cardsPath) {
      req.url = `${cardsPath}/index.html`;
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
  base,
  plugins: [cardsPage(base)],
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
