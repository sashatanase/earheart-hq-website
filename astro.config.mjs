import { defineConfig } from "astro/config";

// BASE_PATH lets the same code serve from a sub-path (GitHub Pages: /earheart-hq-website)
// or from a domain root (earheart.app) without changing any links.
export default defineConfig({
  site: process.env.SITE_URL ?? "https://earheart.app",
  base: process.env.BASE_PATH ?? "/",
  trailingSlash: "always",
});
