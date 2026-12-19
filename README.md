# AirSlice — Gesture-Controlled Fruit Slicer

![AirSlice Banner](assets/og-thumbnail.jpg)

**Live Demo:** [https://airslice-five.vercel.app/](https://airslice-five.vercel.app/)

A fast, zero-build browser game where your **index finger becomes a glowing blade**. Powered by **MediaPipe HandLandmarker**, **HTML5 Canvas**, and the **Web Audio API**, everything runs 100% client-side—no server, no build step, and your webcam feed never leaves your device.

## Features

- **Real-Time Dual-Hand Tracking:** Uses `@mediapipe/tasks-vision` (HandLandmarker with `numHands: 2`), persistent Left/Right slot matching (cyan & coral blades), adaptive exponential smoothing, and exact mirrored cover-crop coordinate mapping so both hands slice independently on any screen ratio.
- **Instant Mouse / Touch Fallback:** Visitors without a webcam (or who decline camera permissions) can play immediately by dragging/swiping.
- **12 Recognizable Fruits:** Apple 🍎, Banana 🍌, Watermelon 🍉, Orange 🍊, Strawberry 🍓, Grapes 🍇, Pineapple 🍍, Mango 🥭, Kiwi 🥝, Peach 🍑, Cherry 🍒, and Pear 🍐 — plus golden bonus stars ⭐.
- **Three Game Modes:**
  - **Arcade:** Lives + escalating wave speed, bonus golden starfruits (`+30`), and bombs.
  - **Zen:** 60-second sprint with no bombs—pure combo chasing.
  - **🎈 Kids:** Endless free-play mode with giant slow-floating fruits, extra forgiving hitboxes, zero bombs, no lives/timer, rainbow confetti bursts, and cheerful callouts. Includes **Fruits + A–Z**, **Fruits Only**, and **A–Z Alphabet** (`A for Apple` … `Z for Zebra`) with gentle **Web Speech API** voice readout!
- **Three Difficulty Levels:**
  - **Easy:** 5 lives, larger/slower fruits, gentle spawn rate, rare bombs (6%–12%).
  - **Medium:** 3 lives, balanced speed & wave scaling, moderate bombs (14%–26%).
  - **Hard:** 3 lives, fast gravity, rapid multi-fruit waves, smaller fruits, frequent bombs (22%–37%), and **1.5× score multiplier**.
- **Gesture Controls (Live 5-Gesture Classifier):**
  - `☝️ Point (Index finger)` — Slice fruits and build combos
  - `✊ Fist` — **Slow-Mo** time freeze (`0.36x` speed)
  - `✌️ Peace sign` — **Shockwave Slash** (slices all fruits in range, safely skips bombs; 4.5s cooldown)
  - `🤏 Pinch (Thumb + Index)` — **Fruit Magnet** (pulls nearby fruits toward your hand for huge combos)
  - `🖐️ Open palm (hold ~1s)` — Pause or resume hands-free
- **Procedural Audio & Visuals:** Zero external image or audio assets—vector fruit graphics, spinning split halves, juice particle bursts, screen shake, combo multipliers, and synthesized Web Audio sound effects.
- **Privacy & HUD Controls:** Toggle webcam background (`B`), toggle hand skeleton overlay (`H`), mute (`M`), pause (`Space` / `P`).
- **Persistent High Scores:** Saved separately per mode in `localStorage`.

## Project Structure

```text
air-slice/
├── index.html    # App shell, HUD, and overlays
├── style.css     # Responsive neon glassmorphism UI
├── app.js        # Game engine, physics, audio synth & MediaPipe integration
├── vercel.json   # Static deployment config & camera Permissions-Policy header
└── README.md
```

## Run Locally

> **Note:** Browsers block webcam access on `file://` URLs. Serve the folder over `http://localhost`:

```bash
# Option 1: Python
python -m http.server 8000

# Option 2: Node
npx serve .
```

Then open `http://localhost:8000`.

## Deploy to GitHub + Vercel

1. Create a new repository on GitHub (e.g. `air-slice`).
2. Push this folder:
   ```bash
   git remote add origin https://github.com/<your-username>/air-slice.git
   git branch -M main
   git push -u origin main
   ```
3. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and import your GitHub repository.
4. Leave **Framework Preset** as **Other** (no build command or output directory needed) and click **Deploy**.

Vercel automatically serves the site over HTTPS with `vercel.json`'s `Permissions-Policy: camera=(self)` header so webcam tracking works out of the box.

## Tech Stack

- HTML5 Canvas (HiDPI scaled, 60 FPS `requestAnimationFrame` loop)
- Vanilla ES Modules (zero bundler required)
- [MediaPipe Tasks Vision](https://developers.google.com/mediapipe/solutions/vision/hand_landmarker) (`HandLandmarker`, GPU delegate with automatic CPU fallback)
- Web Audio API
