import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "apple-touch-icon.png"],
      manifest: {
        name: "Card Decks",
        short_name: "CardDecks",
        description: "Study card decks app",
        start_url: "/card-decks/",
        scope: "/card-decks/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#0d78f2",
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
  base: "/card-decks/",
  test: {
    environment: "jsdom",
    globals: true, // use describe/it/expect without imports
    setupFiles: "./src/setupTests.js",
    css: true,
  },
});
