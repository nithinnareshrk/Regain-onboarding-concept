# Regain — Guided Story-Arc Onboarding Prototype

A mobile-first (`390px`), clickable React + TypeScript + Framer Motion prototype demonstrating a branching 23-to-27-screen story-arc onboarding redesign for **Regain** (a study-focus and app-blocking app for students).

No backend, no analytics, no real payments, and no external API calls. All state lives in memory only and resets on page reload.

---

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. On desktop viewports, the prototype renders inside a centered `390px` phone frame; on mobile viewports, it fills the viewport edge-to-edge.

---

## Story Arc & Branching Paths (23 to 27 Screens)

The progress bar dynamically computes segments from the active path length and never resets:

- **Exam Yes (`NEET`, `IIT JEE`, or `UPSC`) + 3+ hours screen time:** **27 screens** (includes *Exam Stats* after *Exam*, *Study Apps* before *Distractions*, `"When do your classes end?"` + `"I study at home"` on *Schedule*, YouTube `"Allowed"` + `"Pro: lectures only"` on *Lock Apps*, and lecture-safe first benefit on *Pro Offer*; **26 screens** if *Under 3 hours*, which skips *Fear 2*)
- **Exam Yes (`Class 10`, `Class 11`, or `Class 12`) + 3+ hours screen time:** **26 screens** (includes *Exam Stats* after *Exam*; **25 screens** if *Under 3 hours*)
- **Exam Yes (`Other`) + 3+ hours screen time:** **26 screens** (skips *Exam Stats*, includes *Study Apps* directly after *Exam* and before *Distractions*; **25 screens** if *Under 3 hours*)
- **Exam No + 3+ hours screen time:** **24 screens** (skips *Exam*, *Exam Stats*, and *Study Apps*, using *"your studies"* / *"your goals"* everywhere downstream)
- **Exam No + Under 3 hours screen time:** **23 screens** (skips *Exam*, *Exam Stats*, *Study Apps*, and *Fear 2*)

Every screen includes an interactive touchpoint beyond tapping **Continue** (radar icon blocking, tap-to-bounce Rega, radio/checkbox selections with bottom Rega reaction dock, Class 10 board cohort grid, press-and-hold fast-forward calendar, tap-to-deflect floating distractions, tap-to-silence focus pings, interactive student beacon map, 3 swipeable cards, tap-to-lock distraction tiles, 1-second press-and-hold shield ring, snapping goal slider, suggested schedule + *Home by* chips, 30-day milestone inspector, tap-to-unwrap gift box, simulated permissions with optional *Not now* deferral, live Reels app block demo, 8-second demo focus timer, Day 1 win badge celebration, and honest ₹1 Pro offer).

---

## Dropping In Custom Assets

The prototype runs out of the box with built-in green circular placeholders for Rega and silent fallbacks for missing audio files.

### 1. Rega Expression PNGs (`public/rega/`)

If a specific expression PNG is missing, Rega falls back to `smile.png`; if all PNGs are missing, Rega renders a green circle placeholder displaying the expression name.

- `public/rega/blink.png` *(swapped in for 120ms every 3–5s when reduced motion is off)*
- `public/rega/celebrating.png`
- `public/rega/cheering.png`
- `public/rega/concerned.png`
- `public/rega/determined.png`
- `public/rega/hmm.png`
- `public/rega/listening.png`
- `public/rega/open-talk.png` *(used on the intro and pitch screens)*
- `public/rega/smile.png`

### 2. Voice Clips (`public/audio/voice/`)

Audio unlocks on the first tap (**Get Started** on Screen 1). Every spoken line also appears as on-screen text.

- `public/audio/voice/01-welcome.mp3` — Screen 1 (Splash)
- `public/audio/voice/02-hi.mp3` — Screen 2 (Rega Teaser)
- `public/audio/voice/08-concern.mp3` — Screen 8 (Fear 1)
- `public/audio/voice/11-comfort.mp3` — Screen 11 (Comfort)
- `public/audio/voice/12-meet.mp3` — Screen 12 (Rega Pitch)
- `public/audio/voice/15-relief.mp3` — Screen 15 (Relief)
- `public/audio/voice/19-gift.mp3` — Screen 19 (Gift)
- `public/audio/voice/21-blocked.mp3` — Screen 21 (Demo — Reels app blocked overlay)
- `public/audio/voice/23-win.mp3` — Screen 23 (First Win)

### 3. Background Audio Loop (`public/audio/`)

- `public/audio/bg.mp3` — Optional ambient loop at volume `0.15` (ducked to `0.08` while a voice clip plays; controlled by the top-right mute button).
