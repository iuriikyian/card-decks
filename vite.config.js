import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "/card-decks/",
  test: {
    environment: "jsdom",
    globals: true, // use describe/it/expect without imports
    setupFiles: "./src/setupTests.js",
    css: true,
  },
});
