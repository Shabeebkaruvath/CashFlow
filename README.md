# CashFlow

A modern personal finance tracker redesigned with **Google Material Design 3 (M3)** and full **Progressive Web App (PWA)** offline support.

**Live preview:** [cashflow-six-pi.vercel.app](https://cashflow-six-pi.vercel.app/)

## Features

- **Material 3 Design System**: Tonal color palettes, adaptive Navigation Drawer / Rail / Bottom Bar, rounded containers, smooth transitions, and Light/Dark theme support.
- **Full PWA & Offline Support**:
  - Auto-generated Web App Manifest with `any` and `maskable` icons and app shortcuts.
  - Workbox Service Worker with precaching, font caching, and SPA offline navigation fallback.
  - Firebase Firestore persistent local cache for reading and writing entries offline.
  - Built-in install prompt, iOS Add-to-Home-Screen hint, update banner, and offline status indicator.
- **Dashboard Analytics**: Current bank balance, today's income/expense, monthly net cash flow, 7-day trend chart, recent activity feed, and Quick Add dialog/FAB.
- **Income & Expense Management**: Categorized daily tracking with add, edit, rename, delete, search, and confirmation dialogs.
- **Historical Data & Daily Records**: View any date's income & expense breakdown and add/edit/delete past entries safely.
- **Offline-Ready Reports**: Export monthly summaries as **PDF** (bundled `jspdf`) or **CSV**.

## Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, React Router v7, Lucide Icons
- **PWA**: `vite-plugin-pwa`, Workbox
- **Backend**: Firebase Auth & Firestore (with persistent local cache)
- **Exports**: `jspdf` (offline PDF generation) & CSV

## Getting Started

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/Shabeebkaruvath/CashFlow.git
   cd CashFlow
   yarn install
   ```

2. Create a `.env` file with your Firebase configuration:
   ```env
   VITE_FIREBASE_API_KEY=your-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
   ```

3. Run in development or build for production:
   ```bash
   yarn dev
   yarn build
   yarn preview
   ```

## Deployment

Configured for Vercel (`vercel.json` SPA rewrites). Pushing to `main` triggers an automatic deployment on Vercel.
