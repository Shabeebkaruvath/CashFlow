import process from "node:process";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// Defaults to "/" for Vercel and local dev; GitHub Actions sets VITE_BASE_PATH="/CashFlow/"
const rawBase = process.env.VITE_BASE_PATH || "/";
const BASE_PATH = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;

export default defineConfig({
  base: BASE_PATH,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "prompt",
      includeAssets: [
        "favicon.svg",
        "apple-touch-icon.png",
        "icons/icon-192x192.png",
        "icons/icon-512x512.png",
        "icons/maskable-icon-512x512.png",
      ],
      manifest: {
        name: "CashFlow — Personal Finance Tracker",
        short_name: "CashFlow",
        description:
          "Track your income, expenses, categories, and bank balance with offline support.",
        theme_color: "#0b57d0",
        background_color: "#f8fafd",
        display: "standalone",
        display_override: ["standalone", "minimal-ui"],
        orientation: "portrait-primary",
        scope: BASE_PATH,
        start_url: `${BASE_PATH}?source=pwa`,
        id: BASE_PATH,
        categories: ["finance", "productivity", "utilities"],
        icons: [
          {
            src: "icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icons/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icons/maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
        shortcuts: [
          {
            name: "Add Income",
            short_name: "Income",
            description: "Log today's income",
            url: `${BASE_PATH}income`,
            icons: [{ src: "icons/icon-192x192.png", sizes: "192x192" }],
          },
          {
            name: "Add Expense",
            short_name: "Expense",
            description: "Log today's expense",
            url: `${BASE_PATH}expense`,
            icons: [{ src: "icons/icon-192x192.png", sizes: "192x192" }],
          },
          {
            name: "Daily Records",
            short_name: "Records",
            description: "Inspect past daily records",
            url: `${BASE_PATH}settings/daily-records`,
            icons: [{ src: "icons/icon-192x192.png", sizes: "192x192" }],
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        navigateFallback: `${BASE_PATH}index.html`,
        navigateFallbackDenylist: [/^\/__/],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "google-fonts-stylesheets",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 2000,
  },
});
