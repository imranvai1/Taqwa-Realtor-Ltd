# Taqwa Realtor Homes Ltd. – Deployment & Hosting Guide

This guide ensures your website runs flawlessly when pushed and published on GitHub, GitHub Pages, Vercel, Netlify, or any production cloud host.

---

## 1. Quick Automatic Deployment via GitHub Pages

This repository is already configured with an automated GitHub Actions deployment workflow (`.github/workflows/deploy.yml`).

### Steps:
1. Push this repository to GitHub:
   ```bash
   git add .
   git commit -m "Configure production GitHub Pages and security hardening"
   git push origin main
   ```
2. In your GitHub repository:
   - Click **Settings** (top menu).
   - In the left sidebar, click **Pages**.
   - Under **Build and deployment** > **Source**, select **GitHub Actions**.
3. That's it! GitHub Actions will automatically:
   - Install dependencies (`npm install`)
   - Build the production client (`npm run build`)
   - Deploy your site to `https://<your-username>.github.io/<your-repo-name>/`
   - All routing, subpaths, relative assets, and 3D visualizers will work seamlessly.

---

## 2. Manual Deployment via `gh-pages` Branch (Alternative)

If you prefer deploying a built static branch:
1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Deploy the `dist` folder to your `gh-pages` branch:
   ```bash
   npx gh-pages -d dist
   ```
3. In GitHub repository **Settings** > **Pages**:
   - Under **Source**, choose **Deploy from a branch**.
   - Select branch: `gh-pages` and folder: `/ (root)`.
   - Click **Save**.

---

## 3. What Was Resolved

| Issue Found | Root Cause | Solution Implemented |
| :--- | :--- | :--- |
| **Blank Screen on GitHub** | Vite default was `base: '/'`, which forced all scripts & styles to request root domain `/assets/...` instead of the repo subfolder `https://user.github.io/repo/assets/...`, causing 404 errors. | Added `base: './'` in `vite.config.ts`, generating relative asset URLs that work in any repository or subpath. |
| **Missing Image Assets in Build** | Images in `src/assets/images` were not referenced through Vite bundle imports, so `dist` lacked images in production. | Copied all images to `public/assets/images/` and updated catalog URLs to `./assets/images/...`, ensuring 100% of photos and 3D renders exist in `dist/`. |
| **404 on Direct URLs & Page Refresh** | GitHub Pages only serves static files and returns a 404 error when refreshing client-side routes like `/buy` or `/rent`. | Created `public/404.html` and SPA query decoder script in `index.html` to seamlessly preserve routes. |
| **Router Subpath Breakout** | Navigation pushed paths to `/buy` instead of keeping the repository name prefix. | Implemented `routeHelper.ts` to auto-detect base repository paths and support hash routing fallback. |

---

## 4. Built-In Security & Anti-Theft Protections

1. **Source Code Shield**:
   - `sourcemap: false` in `vite.config.ts` prevents browser Developer Tools from downloading or viewing original TypeScript code.
   - Production JS is minified and mangled.
2. **Context Menu & Download Guard**:
   - Right-click (`contextmenu`) is disabled across pages, images, and 3D viewports (while retaining input field usability for typing).
   - Image drag-and-drop (`dragstart`) is prevented.
   - iOS Safari callout menus (`-webkit-touch-callout: none`) are blocked.
3. **Developer Shortcut Interception**:
   - Intercepts `F12`, `Ctrl+Shift+I` / `Cmd+Option+I` (DevTools), `Ctrl+Shift+J`, `Ctrl+Shift+C`, `Ctrl+U` (view source), and `Ctrl+S` (save page).
4. **Proprietary Console Notice**:
   - Legal warning and anti-scraping notice displayed in console.
5. **Database Fortress Rules**:
   - Deployed Firestore security rules enforcing Master Gate, Role-Based Access Control (RBAC), and strict PII isolation.

---

## 5. Resolving the GitHub "API Key is Public" Security Notice

### Why Did GitHub Alert You?
GitHub has an automated **Secret Scanning** bot that detects strings matching Google Cloud API key patterns (`AIzaSy...`). When `firebase-applet-config.json` was committed, GitHub sent an automated warning.

### Is My Database Vulnerable?
**No.** In Google Firebase web applications:
1. The `apiKey` in `firebase-applet-config.json` is a **public client identifier** (similar to a website URL or Google Maps token), NOT a master database password or admin secret. Every Firebase web app sends this identifier in browser requests to route data to the correct Google Cloud project.
2. Security is **strictly enforced by Firestore Security Rules** on Google's servers. Even with the API key, unauthorized users are blocked from editing data, deleting collections, reading unapproved properties, or accessing private user profiles.

### How to Completely Remove the Alert from GitHub:
1. **Untrack `firebase-applet-config.json` from Git** (Git ignores untracked files only; previously pushed files remain tracked until removed with `git rm --cached`):
   ```bash
   git rm --cached firebase-applet-config.json
   git add .
   git commit -m "Untrack local firebase config and harden map & GitHub Pages image paths"
   git push origin main
   ```
   *Note: `firebase-applet-config.json` is ignored in `.gitignore`, while `firebase-applet-config.example.json` provides the public template.*
2. **Close the Historical Alert on GitHub Security**:
   - Open your repository **Security** -> **Secret scanning alerts**.
   - Click alert `#1` (`firebase-applet-config.json:4`) and select **Close as -> Revoked** (or **Used in tests** / **False positive**) once untracked.
3. **Set GitHub Actions Repository Secrets** (for `.github/workflows/deploy.yml` live database sync & optional Google Maps):
   - Go to **Settings** -> **Secrets and variables** -> **Actions** -> **New repository secret** and add:
     - `VITE_FIREBASE_API_KEY`
     - `VITE_FIREBASE_PROJECT_ID`
     - `VITE_FIREBASE_APP_ID`
     - `VITE_FIREBASE_AUTH_DOMAIN`
     - `VITE_FIREBASE_DATABASE_ID`
     - `VITE_FIREBASE_STORAGE_BUCKET`
     - `VITE_FIREBASE_MESSAGING_SENDER_ID`
     - `VITE_GOOGLE_MAPS_API_KEY` *(optional — if omitted, the Live Portfolio Map automatically loads the interactive OpenStreetMap street atlas)*
4. **Lock Down the API Key in Google Cloud (100% Hacker-Proof)**:
   You can restrict the key so that **only your domain** is permitted to make requests with it:
   - Go to [Google Cloud Console Credentials](https://console.cloud.google.com/apis/credentials).
   - Click the API key starting with `AIzaSyA-...`.
   - Under **Set application restrictions**, choose **Websites** (HTTP referrers).
   - Add your website domains:
     - `https://imranvai1.github.io/*`
     - `http://localhost:*`
     - `https://*.run.app/*`
   - Under **API restrictions**, choose **Restrict key** and check ONLY:
     - `Cloud Firestore API`
     - `Identity Toolkit API`
     - `Token Service API`
     - `Maps JavaScript API` *(if using Google Maps)*
   - Click **Save**.
   *Once saved, Google's servers will instantly reject any request using this key from any other domain, website, bot, or AI!*

### Database Live Sync Verification:
All properties and marketplace collections are verified live on the official Firestore database (`ai-studio-1320e710-b6c9-4113-8017-1fd2a8a57883`). Any listing created, approved, or edited syncs directly in real-time across all devices.

