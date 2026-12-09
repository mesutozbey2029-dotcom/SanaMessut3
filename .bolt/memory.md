# Project memory

## Product intent & audience

- **SanaMessut** by Zehradgnozby Ux — vocabulary/word-learning app (earlier name "Sanasto9" is outdated), Vite + React via Bolt/StackBlitz.
- App includes game list, playable sessions, settings, listening settings, signup, word lists ("Tüm Kelimeler", "Favoriler"), onboarding/repair flow, batch word adding, word image assignment (AI-generated + batch), export ("Dışa Aktar") flow.
- Backend: remote Supabase (URL + anon key embedded in `src/lib/supabase.ts`, synced with `.env`); Cloudflare Workers/AI used for word-meaning generation and AI image generation.
- User communicates in Turkish; assistant responds in Turkish.
- User transfers project Bolt → GitHub → new Bolt accounts; cross-account portability is a core requirement. GitHub repo: `mesutozbey8844-bot/SanaMessut`.
- **Offline Android app goal: completed.** Capacitor + Android platform, app id `com.sanamessut.app`.
- User consistently demands scoped changes: nothing outside requested edits may be altered or broken; never delete/reset user data. PWA-side code must not be touched when fixing APK-only issues.

## Brand personality & voice

- User values non-breaking fixes, root-cause explanations, simple-language Turkish reports, and avoiding wasted tokens on repeat debugging.
- Honest test reporting required: untested features must not be reported as working.
- If a response is cut off, resume from where it stopped — continue without restarting.
- Tasks can span sessions (Bolt token limits).

## Visual design & UX direction

- App shell: **top header bar** + **bottom navigation**; both hidden during active game sessions, restored on completion/exit.
- **Bottom nav:** blue default; selected tab darker tone + light-blue background highlight.
- **Back buttons:** unified translucent light-blue background with thin blue border.
- "Listeler ve kelimeler" cards: icons left of title, reduced height.
- Listening settings button on game screen: small, thin, less prominent; selected word-lists box uses light-blue background.
- Login screen has a **"Bağlantıyı test et"** self-diagnosis button.
- **Repair button** appears only when a service worker controls the page.
- Writing games show blue/green feedback flashes that auto-fade.
- **Game top bar:** title, close (X), word counter all **blue**; button/background colors untouched (all games).
- **Word management (long-press selection mode):** "Tümünü seç" and "Seçenekler" buttons both **normal (dark) blue** (user rejected earlier light-blue styling; change applied, device verification pending). Long-press shows only these two; all bulk/single actions live in the "Seçenekler" panel (opens for single-word selection too).
- **Seçenekler panel labels:** "Görsel ata" → "Otomatik Görsel Oluştur"; "Durum" → **"Öğrenme Durumunu Değiştir"** (latest, pending verification).
- **Export screen ("Eklenecek bilgiler")**: last three options — "Öğrenme durumu", "Favori", "Görsel bağlantısı" — removed from that section only.
- **Native Android safe areas** must be **blue** via native edge-to-edge overlay (Android 15 defaults to white).
- **Android system back-button hierarchy (implemented):** game → "Oyunlar"; inside "Listeler ve Kelimeler" → parent list screen → "Oyunlar"; main screens → "Oyunlar" (no app exit); panels close first; on "Oyunlar" home → exit app. Applies to APK and browser/PWA.

## Decisions, constraints & rationale

- Stack: **Vite + React**, Tailwind CSS, Lucide React icons, JSX, `@/` alias → `src/`. No extra UI packages (per `.bolt/prompt`).
- **Correct database (current account):** Supabase ref `guuscloaawpxrynxjwlv`. Prior DBs (`pkvsbxlonyojzjofgodo`, `wbudzkzxdzzscwoaevja`, `ptmgthsocmcrzsvmaqyf`) all stale after transfers.
- **Recurring transfer bug (4 occurrences, solved each time):** on Bolt→GitHub→Bolt transfers the `.env` appears missing but is present (hidden file). Root cause is stale embedded Supabase URL/key in `src/lib/supabase.ts`. Fix: overwrite embedded constants with current `.env` values, rebuild, verify no old ref remains in bundle, type-check. No other code touched.
- Signup "Failed to fetch" after transfer = same root cause.
- **Cloudflare image-generation fix (latest session):** "Otomatik Görsel Oluştur" failed because Cloudflare secrets (`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`) existed but the `generate-word-image` Supabase Edge Function was not deployed on the current project (empty function list after transfer). Function redeployed, now **ACTIVE**; a stale "up to date" deploy record was bypassed by touching a comment line. App code untouched; build verified. User device test pending.
- **GitHub Actions Secrets:** user given `VITE_SUPABASE_URL` (`https://guuscloaawpxrynxjwlv.supabase.co`) and `VITE_SUPABASE_ANON_KEY` (`eyJ...`) as copyable values. Until updated, Actions-built APKs point at the old DB. User confirmation still pending.
- **GitHub Actions APK pipeline (working, preserved):** workflow `.github/workflows/android-apk.yml`; user's edits removing `capacitor-cordova-android-plugins` from `android/settings.gradle` and `android/app/build.gradle` must be preserved.
- Locally built APKs: signed `SanaMessut.apk` (~3.4 MB) + debug APK in project root; overwrite-install works. Play release needs user's own key (Play App Signing recommended).
- **TTS architecture:** APK uses same **Web Speech API (`speechSynthesis`)** path as PWA by default; native TTS bridge only as fallback. Native `onDone` waits removed (fixed game 12 listening lag). Zero-wait settings preserved; PWA side untouched.
- **Speech speed persistence:** local device settings always take priority; remote used only when no local record; auto voice selection never touches speed.
- **Voice selection:** dropdowns show all device voices unfiltered, language in parentheses.
- **Offline architecture (implemented):**
  - `public/sw.js`: caches app shell, JS/CSS, fonts, word images; never caches Supabase data requests.
  - `index.html`: registers own SW, cleans old/foreign workers, single reload only if a foreign worker was removed.
  - `src/lib/offlineStore.ts`: key-value device storage (Capacitor-compatible) for snapshots + pending progress queue.
  - `LibraryContext.tsx`: opens with last cached data when offline; results auto-synced when online.
- Offline-capable: open, all pages, games, tests, favoriting, progress, seen images, TTS. Online-only: signup/login, word CRUD, AI image generation, cloud sync. First open needs one online session.
- **Android build environment (Debian 12):** SDK 36, Java 21 (Adoptium), Gradle wrapper; environment resets between sessions — recurring `local.properties` rewrite and `MainActivity` one-line access fix. Env/build fixes only — app code untouched.
- Builds verified after changes; hard refresh (Ctrl+Shift+R) for cache issues. Known pre-existing lint: 3 errors in service worker file, unrelated.
- **PWA redeploy requirement:** browser-side changes go live only after user republishes from Bolt.
- Cloudflare AI image generation: uses FLUX model (deprecated SDXL replaced) with correct request shape.

## Open questions & assumptions

- **Unverified by user:** `generate-word-image` fix (auto image generation retest), selection-mode button colors, label rename, export options removal.
- User still needs to update GitHub Actions Secrets (copyable values provided) — unconfirmed.
- Prior unverified items likely outstanding: device testing of back-button hierarchy, blue safe areas, offline mode (first-open-online then airplane test), TTS quality (Finnish + Turkish), SW/Capacitor coexistence, Web Speech fallback in APK, batch word adding with FLUX images, multi-device sync conflict edge cases, signup retest after stale-DB fix.
- **Recurring transfer lesson:** after any account transfer, check that Edge Functions are deployed on the new Supabase project — secrets alone are not enough (same class of issue as stale embedded URL/key).
- Next possible steps: signup retest after republish, new APK build with …