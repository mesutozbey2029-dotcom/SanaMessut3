# Project memory

## Product intent & audience

- **SanaMessut** by Zehradgnozby Ux — vocabulary/word-learning app (earlier name "Sanasto9" is outdated), Vite + React via Bolt/StackBlitz.
- App includes game list, playable sessions, settings, listening settings, signup, word lists ("Tüm Kelimeler", "Favoriler"), onboarding/repair flow.
- Backend: remote Supabase (URL + anon key embedded in `src/lib/supabase.ts`, synced with `.env`).
- User communicates in Turkish; assistant responds in Turkish.
- User transfers project Bolt → GitHub → new Bolt accounts; cross-account portability is a core requirement.
- **Offline Android app goal: completed.** Capacitor + Android platform, app id `com.sanamessut.app`.
- User consistently demands scoped changes: nothing outside requested edits may be altered or broken.

## Brand personality & voice

- User values non-breaking fixes, root-cause explanations, simple-language Turkish reports, and avoiding wasted tokens on repeat debugging.
- Honest test reporting required: untested features must not be reported as working.
- If a response is cut off, resume from where it stopped — continue without restarting.

## Visual design & UX direction

- App shell: **top header bar** + **bottom navigation**; both hidden during active game sessions, restored on completion/exit.
- **Bottom nav:** blue default; selected tab darker tone + light-blue background highlight.
- **Back buttons:** app-wide unified translucent light-blue background with thin blue border.
- "Listeler ve kelimeler" cards: icons left of title, reduced height matching other cards.
- Listening settings button on game screen: small, thin, less prominent; selected word-lists box uses light-blue background.
- Login screen has a **"Bağlantıyı test et"** self-diagnosis button.
- **Repair button** appears only when a service worker controls the page.
- Writing games show blue/green feedback flashes that auto-fade.
- **Android system back-button hierarchy (implemented, incl. latest update):** game → "Oyunlar" main menu; inside "Listeler ve Kelimeler" → parent list screen → "Oyunlar"; **"Listeler ve Kelimeler" main screen → "Oyunlar" (no app exit)**; **"Ayarlar" main screen → "Oyunlar" (no app exit)**; open panels (listening settings / word-list filter) close first; on "Oyunlar" home → exit app. Top header's back button untouched but follows same hierarchy. Applies to both native APK and browser/PWA.

## Decisions, constraints & rationale

- Stack: **Vite + React**, Tailwind CSS, Lucide React icons, JSX, `@/` alias → `src/`. No extra UI packages (per `.bolt/prompt`).
- **"Failed to fetch" root cause (resolved twice):** embedded Supabase URL/key in `src/lib/supabase.ts` go stale on account transfers while `.env` holds current values. Fix: overwrite embedded constants from `.env`, verify old URL gone from bundle, rebuild. New account = new DB project; schema (`categories`, `subcategories`, `words`) re-created via migrations — part of transfer procedure.
- **Speech speed persistence (fixed):** local device settings always take priority; remote used only when no local record; auto voice selection never touches speed.
- **Voice selection:** dropdowns show all device voices unfiltered, language in parentheses; Android TTS kept as device default.
- **Offline architecture (implemented):**
  - `public/sw.js`: caches app shell, JS/CSS, fonts, word images; **never caches Supabase data requests**.
  - `index.html`: startup script registers own SW, cleans old/foreign workers, reloads once only if a foreign worker was removed.
  - `src/lib/offlineStore.ts`: key-value device storage (Capacitor-compatible) for snapshots + pending progress queue.
  - `LibraryContext.tsx`: opens with last cached data when offline; results auto-synced when online.
- Offline-capable: open, all pages, games, tests, favoriting, progress, seen images, TTS (with offline voice pack). Online-only: signup/login, word CRUD, AI image generation, cloud sync.
- **First-open requirement:** one online session for initial caching/login; thereafter fully offline.
- **APK path (native Capacitor, not PWA Builder):** PWA Builder wraps the live site with browser UI; Capacitor APK embeds `dist`, opens full-screen.
- **Latest APK build:** after back-button hierarchy update for "Listeler ve Kelimeler" and "Ayarlar". Signed `SanaMessut.apk` (~3.4 MB) and `SanaMessut-debug.apk` in project root, overwrite-install. Signing with existing key via config; Play release needs user's own key (Play App Signing recommended).
- **Android build environment (Debian 12):** Android SDK 36, Java 21 (Adoptium), Gradle wrapper; environment can reset between sessions — re-setup may be needed; recurring issues: `local.properties` must be rewritten, `MainActivity` needs a one-line access fix on rebuilds. Env/build fixes only — app code untouched.
- Builds verified after changes; hard refresh (Ctrl+Shift+R) for cache issues. Known pre-existing lint: 3 errors in service worker file, unrelated.
- **PWA redeploy requirement:** browser-side behavior changes only go live after user republishes from Bolt; installed PWA keeps old version until then.

## Open questions & assumptions

- Latest APK (with "Ayarlar"/"Listeler" back-button change) **not yet tested on device** — user must overwrite-install and verify: back-button behavior, DB connection, offline mode, TTS.
- Browser/PWA back-button change not yet live until user republishes; untested after publish.
- Real-device offline behavior partially unverified; test: app opens with internet off, cached images visible, TTS works.
- SW coexistence with repair button and Capacitor WebView context untested.
- Sync conflict handling is basic (queue + replay); multi-device conflict edge cases unconfirmed.
- Next possible steps: device testing, Play Store publishing support (Play Console account, listing, privacy policy, user's own signing key), real-device debugging.