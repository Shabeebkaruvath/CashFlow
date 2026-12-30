# CashFlow

A modern personal finance tracker redesigned with **Google Material Design 3 (M3)** and full **Progressive Web App (PWA)** offline support.

**Live previews:**

- **Vercel:** [cashflow-six-pi.vercel.app](https://cashflow-six-pi.vercel.app/)
- **GitHub Pages:** [shabeebkaruvath.github.io/CashFlow](https://shabeebkaruvath.github.io/CashFlow/)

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

## Deployment (Dual: GitHub Pages + Vercel)

Both platforms deploy from `main` with automatic base-path handling via `VITE_BASE_PATH` in [`vite.config.js`](vite.config.js):
- **Vercel** builds with the default base path `/`.
- **GitHub Pages** builds with `VITE_BASE_PATH=/CashFlow/` inside [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

### GitHub Pages (one-time setup)
1. Go to **Repository → Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
2. Go to **Repository → Settings → Secrets and variables → Actions → New repository secret** and add:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_MEASUREMENT_ID`
3. In **Firebase Console → Authentication → Settings → Authorized domains**, add `shabeebkaruvath.github.io`.
<<<<<<< HEAD
=======
<<<<<<< HEAD
4. Images
   <img width="1585" height="752" alt="Screenshot From 2026-12-30 13-28-06" src="https://github.com/user-attachments/assets/e0ef8a24-1911-4f96-96a3-8c8abf581abc" />

=======
>>>>>>> temp-save

### Vercel (one-time setup)
1. In **Vercel Dashboard → CashFlow → Settings → Git**, ensure `Shabeebkaruvath/CashFlow` (`main`) is connected.
2. In **Settings → General → Node.js Version**, select **20.x** or **22.x**.
3. Ensure the same 7 `VITE_FIREBASE_*` keys are configured in **Settings → Environment Variables**.
4. Leave `VITE_BASE_PATH` unset on Vercel (defaults to `/`).
<<<<<<< HEAD
=======
>>>>>>> 27e2aa0 (ci: support dual deployment for both Vercel (/) and GitHub Pages (/CashFlow/))
>>>
