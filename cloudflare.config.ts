import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    "name": "portfolio-pratham-v5",
    "compatibilityDate": "2026-09-21",
    "observability": {
      "enabled": true
    },
    "assets": {
      "notFoundHandling": "single-page-application"
    }
  }
});
