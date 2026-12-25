# Pace Program

A personal cricket fast-bowling coaching app.  
Target: **125 km/h by end of August 2027** · checkpoint **111 km/h by 31 March 2027** (re-planned Dec 2026 from 106 km/h).

Built to run locally on your Pixel phone with a `file://` URL. No server, no login, no cloud. All data lives in your browser (`localStorage`).

---

## What's in it

```
pace-program/
├── index.html              — HTML shell (markup only)
├── styles.css              — All styling + animations
├── manifest.webmanifest    — PWA metadata (for future install)
├── sw.js                   — Service worker (only activates on HTTPS)
├── assets/
│   ├── icon-192.png
│   └── icon-512.png
├── js/
│   ├── state.js            — Storage, defaults, utilities, migrations
│   ├── backcare.js         — V4: back block, daily back gate, drill swaps, plyo stages
│   ├── faults.js           — Video-log fault engine
│   ├── program.js          — Calendar blocks + roadmap
│   ├── exercises.js        — Exercise library + prescriptions
│   ├── sessions.js         — Session builder
│   ├── progress.js         — PBs, streaks, milestones, consistency
│   ├── match.js            — Match log, tags, patterns
│   ├── charts.js           — SVG rendering (arc, chart, rings, Gantt)
│   ├── reminders.js        — ICS calendar generation
│   ├── animations.js       — Number counters, toasts, PR celebration
│   ├── ui.js               — DOM rendering
│   └── main.js             — Event bootstrap
└── README.md               — This file
```

---

## Run it on your Pixel (file://)

**Option 1 — Files app**
1. Extract the `pace-program` folder to your phone's storage (e.g. `Downloads/pace-program/`)
2. Open Chrome on Pixel
3. Address bar: `file:///storage/emulated/0/Download/pace-program/index.html`  
   (or navigate via the Files app, tap `index.html`, choose Chrome)
4. Bookmark it or "Add to Home screen" (Chrome menu → Add to Home screen). It'll open as a full-screen app.

**Option 2 — Termux + local server (optional, cleaner)**
1. Install Termux (F-Droid recommended)
2. `pkg install python`
3. `cd Downloads/pace-program && python3 -m http.server 8080`
4. Chrome: `http://localhost:8080/`
5. This enables the service worker + PWA install prompt

**Option 3 — GitHub Pages (later, if you want push notifications)**
1. Push this folder to a GitHub repo
2. Settings → Pages → Enable
3. Open the GitHub Pages URL on Pixel
4. Chrome menu → "Install app" — becomes a real PWA with icon on home screen
5. Notifications work (needs HTTPS)

---

## First-run setup

1. Open the app on your phone
2. Go to **Log · Profile & program**
3. Enter:
   - Baseline speed (measure this week — average 6 balls at match effort)
   - Current bodyweight
   - Program start date (today)
   - Target date (2027-03-31) and target (125)
4. **Save**

Everything else generates from there — the roadmap, the timeline, monthly targets, session prescriptions.

---

## 8am morning reminders

1. Go to **Log · Morning reminders**
2. Tap **⤓ Export reminders (.ics)**
3. Move the file to your phone / share it to yourself
4. Open in Google Calendar (Import feature)
5. 90 days of 8am reminders appear — messages rotate weekly and change by phase

Regenerate the .ics every couple of months to refresh.

---

## Daily usage

**Every day**: Open the app → **Today** tab → tap "Build this session" → follow it → mark exercises done with RPE → tap Save.

**Every week**: Punch in one speed reading. Sunday, 8-10 balls, average middle 6.

**Every 6 weeks**: Do a physical retest (CMJ, SJ, jumps, med ball throws) — Log · Physical retest.

**Every match**: Match tab → log figures + sliders + tags. Takes 60 seconds.

**Weekly** (recommended): Log · Backup → Export JSON. Keep a copy.

---

## The core loop (why this app exists)

- **Weekly speed reading is the single most important input.** Without it, the roadmap is imaginary.
- **Front-foot brace iso every gym day** is the highest-leverage in-season fix.
- **No conventional deadlifts** — the app never prescribes them because of your lower-back sensitivity.
- **No heavy legs day before bowling** — the calendar auto-routes around this.
- **Adaptive re-plan** — if you fall 1.5 km/h behind a monthly checkpoint, the Re-plan panel appears with two honest options: extend timeline or lower target. Never intensifies silently.

---

## Iterating on the app

Edit any file with a text editor on your phone or PC:
- **New exercise?** → add to `js/exercises.js` (`PP.EX` object)
- **New session type?** → add to `PP.SESSION_TEMPLATES` in same file + note in `PP.getSessionNote`
- **Change block dates?** → edit `js/program.js` `PP.BLOCKS`
- **Different tags for match log?** → edit `js/match.js` `PP.MATCH_TAGS`
- **Different reminder messages?** → edit `js/reminders.js` `PP.Reminders.MESSAGES`
- **Style tweaks?** → `styles.css`

Refresh the page after editing. No build step, no npm, no compile.

---

## What lives in the app vs the chat with Claude

**App:** speed log, workouts, session prescriptions, roadmap tracking, match log, milestones, reminders

**Claude chat:** video analysis (upload footage there, it'll frame-by-frame), plan pivots when 3+ weeks off-track, new drill design, injury flags, coaching conversations

**Weekly workflow:** Export JSON from app → paste key numbers to Claude → adjust plan if needed.

---

Ship it.


---

## V4 (Dec 2026)

**Daily order:** rate the back (0-10) → 15-min back block → build today's session.

**Back gate**
- 0-2 green: full plan
- 3-4 amber: impact plyos, loaded bending, overhead/slam throws, sprints and weighted balls swapped for back-safe versions; plyo stage drops one level for 7 days
- 5+ red: session replaced by a recovery day (easy bike + core). See a doctor if pain spreads into the leg, or for numbness, tingling or weakness.

**Plyo stages** (set by block): 1 landing + stick → 2 bounding + lateral → 3 reactive.

**Calendar:** Back reset (Dec 26–Jan 18) → Indoor power I (Jan 19–Feb 7) → Indoor power II (Feb 8–28) → Outdoor return (Mar) → Checkpoint test (Mar 29–Apr 11) → Pre-season → In-season 2027 → 125 test (Aug 16–31).

**Body:** log weight + waist (belt line) weekly in Quick log. The waist tracks fat vs muscle better than the scale.

**Updating:** the app migrates your existing data automatically on first open. Export JSON first anyway.
