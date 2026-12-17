# Kashinath Alauddin School and College Official Website

Bilingual (**Bangla & English**) institutional web portal, online admission application system, exam result lookup, notice board, and Firebase-secured Admin Dashboard for **Kashinath Alauddin School and College**.

## Architecture & Directory Structure

- `/index.html` — HTML5 entry point with SEO meta tags and Google Fonts (`Playfair Display`, `Plus Jakarta Sans`, `Hind Siliguri`).
- `/src/index.css` — Tailwind CSS v4 configuration, typography scales, tabular numerals, and reduced-motion accessibility.
- `/src/firebase/config.ts` — Firebase App, Auth, Firestore (with `firestoreDatabaseId`), Storage initialization, and structured error handling.
- `/src/firebase/services.ts` — Public queries, atomic batch submissions (admission + non-PII tracking, results + exact lookup), and Admin CRUD operations.
- `/src/i18n/` — Complete English (`en`) and Bangla (`bn`) translation dictionary and `LanguageContext`.
- `/src/pages/` — All 20 public pages (`Home`, `About`, `History & Mission`, `Principal's Message`, `Governing Body`, `Teachers & Staff`, `Academic Info`, `Classes & Departments`, `Admission Info`, `Online Admission`, `Notice Board` + Details, `Exam Results`, `Class Routine`, `Academic Calendar`, `Syllabus & Downloads`, `Photo Gallery`, `Video Gallery`, `Student Activities`, `Contact Us`, `Privacy Policy`).
- `/src/admin/` — Secure `/admin` route with Google Firebase Authentication, role validation, and full management tabs.
- `/src/utils/` — Pure input validation, tracking/lookup key generation, URL sanitization, and unit tests (`validation.test.ts`).
- `/firestore.rules` & `/storage.rules` — Restrictive Firebase security rules protecting student PII and restricting admin writes.
- `/firebase-blueprint.json` & `/firebase.json` — Firestore blueprint schema and Firebase Hosting SPA configuration.

## Local Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Verify Firebase configuration in `firebase-applet-config.json` (already provisioned with your project ID, API key, Storage bucket, and Firestore database ID).
3. Run unit tests:
   ```bash
   npx --yes tsx --test src/utils/validation.test.ts
   ```
4. Start the development server on port 3000:
   ```bash
   npm run dev
   ```
5. Type-check and build for production:
   ```bash
   npm run lint
   npm run build
   ```

## Firebase Configuration & Deployment

1. **Authentication**: Enable **Google** sign-in provider in Firebase Console -> Authentication -> Sign-in method.
2. **Firestore & Storage Rules**: Deploy rules using Firebase CLI:
   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules,storage
   ```
3. **Firebase Hosting Deployment**:
   ```bash
   npm run build
   npx firebase-tools deploy --only hosting
   ```
4. **Adding Additional Administrators**: Sign in as the primary admin (`shiponhasan857@gmail.com`) at `/admin`, open **Admin Accounts**, and add authorized Google user UIDs and emails.

## GitHub & GitHub Pages Deployment

This project includes a pre-configured GitHub Actions workflow (`.github/workflows/deploy.yml`) and subpath-aware routing (`VITE_BASE_PATH`) so it can run directly on GitHub Pages.

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Kashinath Alauddin School and College website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
   *(Or use **Save to GitHub** directly inside AI Studio.)*
2. **Enable GitHub Pages**:
   - Open your GitHub repository **Settings → Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
   - Every push to `main` (or manual run via **Actions → Deploy to GitHub Pages → Run workflow**) will automatically run unit tests, type-check, build, and publish your site to `https://<your-username>.github.io/<your-repo>/`.
3. **Allow `/admin` Login on GitHub Pages**:
   - Open **Firebase Console → Authentication → Settings → Authorized domains**.
   - Click **Add domain** and add `<your-username>.github.io`.

