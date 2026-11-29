# THE LAST TRANSMISSION (`WTX-404`)

**haX.baby 404 Hackathon Submission**  
*Theme: The Last Transmission — Haunted*

An interactive, analog-horror shortwave radio receiver that transforms arbitrary HTTP 404 routes into a surviving broadcast from an abandoned 1989 coastal observatory.

---

## Project Story

In November 1989, **WTX-404 // Northwatch Shortwave Observatory** ceased regular transmissions. Its primary index remains online, but several relay routes have fallen into dead air.

When a visitor lands on any missing URL (such as `/broadcast/last-voice`, `/archive/forgotten-frequency`, or `/transmission/000`), they do not see a generic error card—they discover an abandoned shortwave receiver resting at `5.180 MHz`, its red recording indicator pulsing gently in silence.

By activating **TUNE INTO THE LAST SIGNAL** (or sweeping the analog dial via mouse, touch, or keyboard), the visitor locks onto `7.404 MHz`, recovers the station's final broadcast and operator log (`LOG #NW-89-404`), and can optionally fine-tune `+0.04 MHz` to `7.444 MHz` to uncover a hidden BFO sub-carrier tape loop—all while keeping a real, always-visible route back to the Station Home (`/`).

---

## Features

- **Genuine HTTP 404 Routing**: Every unknown URL returns an actual **HTTP 404** status code (not HTTP 200) across:
  - Production Node server (`server.mjs`)
  - Vite dev & preview servers (`realHttp404Plugin` in `vite.config.ts`)
  - Vercel (`vercel.json`)
  - Netlify (`netlify.toml`)
  - GitHub Pages / Cloudflare Pages (`dist/404.html`)
- **Dynamic Path Diagnostics**: Displays the exact requested missing path, deterministic sector code, and carrier diagnosis without pretending the invalid route is a real page.
- **Interactive Shortwave Receiver**:
  - Custom SVG + CSS analog frequency scale (`4.5`–`9.5 MHz`), rotary dial, and VU signal-strength meter (`dBm` + percentage + text status).
  - Smooth ease-out tuning animation to `7.404 MHz` (instant under `prefers-reduced-motion`).
  - Manual slider and `±0.04 MHz` / `BFO 7.444` fine-tuning controls.
  - Optional hidden sub-carrier discovery at `7.444 MHz`.
  - **Silent by default**: Zero autoplay audio; optional user-initiated Web Audio API shortwave static & carrier synthesizer with visible mute/stop toggle.
  - **Resettable**: `REPLAY TRANSMISSION` returns the receiver to its idle `5.180 MHz` state.
- **Accessible & Responsive**:
  - Full keyboard navigation, high-contrast `:focus-visible` outlines, `aria-live="polite"` demodulator announcements, and `prefers-reduced-motion` support.
  - Responsive layout tested down to `360px` mobile width without horizontal overflow.

---

## Installation & Running Locally

### Prerequisites
- Node.js 20+ (verified on Node `v22.23.2`)
- npm 10+

### Setup & Development
```bash
npm install
npm run dev
```

### Lint, Type-Check & Production Build
```bash
npm run lint
npm run build
```

### Run Production Server (with Genuine HTTP 404)
```bash
npm start
```
The production server listens on `http://localhost:4173` (or `process.env.PORT`):
- `GET /` → `200 OK` (`dist/index.html`)
- `GET /archive` → `200 OK` (`dist/index.html`)
- `GET /<any-missing-path>` → `404 Not Found` (`dist/404.html`)

---

## Architecture & Key Files

- `index.html` & `404.html` — Multi-page Vite entrypoints; `404.html` sets `window.__FORCE_404__ = true` and loads absolute `/assets/*` paths.
- `vite.config.ts` — Configures `base: '/'`, multi-page Rollup inputs, and `realHttp404Plugin` for dev/preview HTTP 404 responses.
- `server.mjs` — Zero-dependency Node HTTP server for production hosting with genuine HTTP 404 status codes.
- `vercel.json` & `netlify.toml` — Platform routing rules serving `/404.html` with HTTP `404`.
- `src/components/RadioReceiver.tsx` — Core receiver state machine, tuning animation, and audio integration.
- `src/components/FrequencyDial.tsx` — Analog frequency scale, rotary knob SVG, range slider, and BFO fine-tuning controls.
- `src/components/SignalMeter.tsx` — SVG VU needle meter, segmented phosphor bar, and text-based signal status.
- `src/components/TransmissionLog.tsx` — Recovered broadcast, `LOG #NW-89-404`, and optional `7.444 MHz` sub-carrier note.
- `src/components/RecoveryNavigation.tsx` — Always-visible `RETURN TO THE STATION HOME`, `STATION ARCHIVE`, and `REPLAY TRANSMISSION` controls.
- `src/utils/radioAudio.ts` — Optional Web Audio API shortwave static & carrier tone generator.

---

## 60-Second Demonstration Script

1. **0:00–0:10 — Genuine 404 Entry**: Open `/broadcast/last-voice` directly in the browser with DevTools Network open. Point out the **HTTP 404** document status, `STATION IDENTIFICATION: UNKNOWN`, and the dynamic `REQUESTED PATH: /broadcast/last-voice` diagnostic.
2. **0:10–0:25 — Signature Tuning Interaction**: Click **TUNE INTO THE LAST SIGNAL**. Watch the amber needle sweep from `5.180 MHz` to `7.404 MHz`, the VU meter lock at `94%`, and the recovered transmission + `LOG #NW-89-404` appear.
3. **0:25–0:40 — Optional Sub-Carrier & Audio**: Click **BFO 7.444** to reveal the hidden `REEL-04-LOOP-B` tape note, and optionally toggle **AUDIO: ON [MUTE]** to hear the synthesized shortwave carrier.
4. **0:40–0:50 — Reset & Replay**: Click **REPLAY TRANSMISSION** to return the receiver to its idle `5.180 MHz` state.
5. **0:50–1:00 — Useful Recovery**: Click **RETURN TO THE STATION HOME** (`/`) and **OPEN STATION ARCHIVE** (`/archive`) to show working navigation back into the site.

---

## Asset Credits

- **Visuals, SVG Hardware & Audio Synthesis**: Original custom CSS, inline SVGs, and Web Audio API synthesis created for this project (no external audio or image libraries).
- **Typography**: Google Fonts — *Cormorant Garamond*, *IBM Plex Mono*, and *IBM Plex Sans* (with system font fallbacks).
- **Frameworks**: React 19, Vite 8, TypeScript.

---

## AI Assistance & Contribution Record

- **Project Concept, Direction & Hackathon Requirements**: Provided by the developer / haX.baby 404 Hackathon brief.
- **Code, UI Design, Audio Synthesis & Documentation**: Implemented with Antigravity AI engineering assistance (scaffolding, React/TypeScript components, SVG hardware UI, CSS design system, HTTP 404 server/platform routing, and automated verification).
- **Third-Party Libraries**: `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `typescript`, `oxlint`.
