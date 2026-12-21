<div align="center">

# 🎂✨ Birthday 3D Story

**An interactive 3D birthday & love story experience built with Three.js, Web Audio API, and zero build tools.**

*Light up the room, blow out 3D candles with your microphone, launch sky lanterns with personal wishes, flip 3D Polaroid memories, and unseal a wax-sealed birthday letter.*

[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b.svg?style=for-the-badge)](./LICENSE)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-000000.svg?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-ES%20Modules-f7df1e.svg?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Zero Build](https://img.shields.io/badge/Build-Zero%20Config-10b981.svg?style=for-the-badge)](#quick-start)

[Features](#-features) • [Story Chapters](#-9-chapter-interactive-story) • [Quick Start](#-quick-start) • [Personalize](#-personalization) • [Deploy](#-deploy) • [Contributing](#-contributing)

</div>

---

## ✨ Overview

**Birthday 3D Story** (`birthday-3d-story`) turns a birthday greeting into a cinematic, interactive 3D celebration right in the browser. Designed for sending to a partner, crush, or loved one, every element — from the recipient's name and anniversary day counter to 6 Polaroid photos, sky-lantern notes, and an attached voice message — can be customized directly in the browser or shared via URL parameters.

This repository contains two experiences:
- **`birthday-3d/`** — The flagship **3D interactive story** built with Three.js (UnrealBloom post-processing, ACES Filmic tone mapping, PBR lighting, procedural watercolor Polaroids, Web Audio music box synthesizer, microphone candle blowing, and more).
- **`birthday/`** — The **classic 2D CSS3/jQuery** birthday animation (original work by [ayusharma/birthday](https://github.com/ayusharma/birthday)) included as inspiration and a lightweight fallback.

---

## 🌟 Features

### 🎇 Cinematic 3D Scene (`birthday-3d/`)
- **Full 360° Interactive Stage** — Smooth OrbitControls camera choreography across 9 chapters, `ACESFilmicToneMapping`, `RoomEnvironment` reflections, and `UnrealBloomPass` glow.
- **Interactive 3D Birthday Cake & Candles** — Light the candles and blow them out either by **clicking the flames** or **blowing into your microphone** (real-time Web Audio RMS detection).
- **Floating Sky Lanterns & Wish Release** — Tap drifting lanterns to read *"Things I love about you"* notes, or type a custom wish and release your own glowing lantern into the starry sky.
- **3D Flip Polaroid Memory Gallery** — 6 orbiting Polaroid cards with procedural watercolor illustrations out of the box (no broken images), or upload your own photos with dates & back-side love notes.
- **Wax-Seal Red Envelope & Glassmorphic Letter** — Break the red wax seal to reveal a typed birthday letter, complete with an optional **attached voice recording** that gently ducks the background music.
- **Dual Audio Engine** — Switch anytime between a procedural **Web Audio Music Box ballad** (Fmaj7 → Dm7 → Bbmaj7 → C7) and an **MP3 track** (`assets/hbd.mp3`).
- **Interactive Fireworks, Rose Petals & Balloons** — Tap the night sky to launch fireworks, bounce lettered balloons (`H-B-D-♥` + recipient initials), and toggle the **"Days Together" love counter**.
- **Built-in Live Customizer** — Click the ✏️ button to edit names, banner text, anniversary date, wishes, lantern quotes, voice audio, and 6 Polaroid photos (auto-resized for smooth performance in `localStorage`).

---

## 📖 9-Chapter Interactive Story

| # | Chapter | What Happens |
| :-: | :--- | :--- |
| 1 | **Intro** | Pitch-dark stage with a quiet invitation to turn on the lights. |
| 2 | **Lights** | Warm stage lights illuminate the room; 360° camera orbit unlocks. |
| 3 | **Music** | Romantic music box melody (or MP3) fades in smoothly. |
| 4 | **Decorate** | 3D celebratory bunting banner drops in with custom text. |
| 5 | **Balloons** | Interactive lettered balloons float up (`H B D ♥` + recipient name). |
| 6 | **Cake** | Multi-tier 3D birthday cake appears center stage. |
| 7 | **Candles** | Candles ignite — make a wish and blow them out via **Mic** or click. |
| 8 | **Celebrate** | Fireworks erupt, rose petals fall, and you can relight or tap the sky. |
| 9 | **Memories & Letter** | Orbiting 3D Polaroid gallery, glowing sky lanterns, and the wax-sealed birthday letter. |

---

## 🚀 Quick Start

No bundler or build step is required — `birthday-3d/` loads Three.js directly via ES Module import maps (`jsDelivr` CDN), so any static HTTP server works immediately.

### 1. Clone the repository
```bash
git clone https://github.com/hoangmanhtruong-uet-dev/birthday-3d-story.git
cd birthday-3d-story
```

### 2. Run locally

**Using Node.js (`npx`):**
```bash
npx serve birthday-3d -l 8081
```

**Or using Python 3:**
```bash
python -m http.server 8081 --directory birthday-3d
```

Then open **http://localhost:8081** in your browser. 🎉

> [!TIP]
> To run the classic 2D version instead, serve the `birthday/` directory:
> ```bash
> npx serve birthday -l 8081
> ```

---

## 🎨 Personalization

There are **three ways** to customize `birthday-3d` for your recipient:

### Option 1: In-Browser Customizer (Fastest)
1. Open the app and click the **✏️ Customize** button in the top-right corner.
2. Edit the recipient name, sender name, 3D banner text, anniversary date, wishes, voice recording, 6 Polaroid photos, and lantern messages.
3. Click **Save** (stored in `localStorage`) or **🔗 Copy link** to generate a shareable URL.

### Option 2: Shareable URL Parameters
Pass query parameters directly in the URL — great for sending a personalized link without editing code:

```text
https://your-site.example/?name=Linh&from=Truong&since=2024-06-15&msg=Happy%20Birthday!|Wishing%20you%20all%20the%20happiness
```

| Parameter | Description | Example |
| :--- | :--- | :--- |
| `name` | Recipient name (also shapes the 3D balloon letters) | `name=Minh%20Anh` |
| `from` | Sender signature at the bottom of the letter | `from=Your%20Love` |
| `since` | Anniversary date (`YYYY-MM-DD`) for the love day counter | `since=2024-06-15` |
| `msg` | Letter lines separated by `\|` or newlines | `msg=Line%201\|Line%202` |

### Option 3: Static Files (Best for Hosting Your Own Site)
1. Place up to 6 images in `birthday-3d/assets/photos/` (e.g., `photo1.jpg` … `photo6.jpg`).
2. Edit `DEFAULT_PHOTOS`, `DEFAULT_CONFIG`, and `DEFAULT_LANTERN_MESSAGES` inside [`birthday-3d/js/config.js`](./birthday-3d/js/config.js):
   ```js
   src: './assets/photos/photo1.jpg',
   ```
3. *(Optional)* Replace `birthday-3d/assets/hbd.mp3` with your own song, or add `birthday-3d/assets/voice.mp3` and set `voiceDataUrl: './assets/voice.mp3'`.

---

## 📁 Project Structure

```text
birthday-3d-story/
├── birthday-3d/                # Main 3D Three.js experience
│   ├── index.html              # Entry page, modals, and Three.js import map
│   ├── styles.css              # Glassmorphic UI, wax-seal envelope, Polaroid flip CSS
│   ├── package.json            # Metadata & local dev scripts
│   ├── assets/
│   │   ├── hbd.mp3             # Optional MP3 background track
│   │   └── photos/             # Drop custom Polaroid photos here
│   └── js/
│       ├── main.js             # App state machine, 9-chapter flow, UI & mic input
│       ├── scene.js            # Three.js renderer, camera, OrbitControls, UnrealBloom
│       ├── stage.js            # Room lighting, starry backdrop, 3D bunting banner
│       ├── cake.js             # Multi-tier 3D cake, animated flames & smoke
│       ├── balloons.js         # Interactive floating letter balloons
│       ├── lanterns.js         # Sky lanterns, shooting stars & wish release
│       ├── memories.js         # 3D orbiting Polaroid frames & watercolor generator
│       ├── particles.js        # Fireworks, confetti & falling rose petals
│       ├── audio.js            # Web Audio music box synth, MP3 player & voice ducking
│       └── config.js           # Default copy, localStorage persistence & URL params
├── birthday/                   # Classic 2D CSS3/jQuery version (by Ayush Sharma)
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## 🌐 Deploy

Because `birthday-3d/` is 100% static with zero build requirements, you can deploy it for free in under a minute:

- **GitHub Pages**: Push your customized fork → **Settings → Pages** → deploy from `main` branch, then visit `https://<username>.github.io/birthday-3d-story/birthday-3d/`.
- **Vercel / Netlify / Cloudflare Pages**: Import the repo and set the **Root Directory** (or publish directory) to `birthday-3d`.

---

## 🤝 Contributing

Contributions, ideas, translations (e.g., English / multilingual UI toggle), new 3D scenes, and bug fixes are very welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) to get started.

---

## 🙏 Credits & License

- **3D Experience (`birthday-3d/`)**: Created by [Hoang Manh Truong](https://github.com/hoangmanhtruong-uet-dev) and released under the [MIT License](./LICENSE).
- **Classic 2D Version (`birthday/`)**: Originally created by [Ayush Sharma](https://github.com/ayusharma/birthday) under the `WTFPL` license — kept here as inspiration and reference.
- Built with [Three.js](https://threejs.org/) and the browser's native Web Audio API.

---

<div align="center">
  Made with ❤️ for unforgettable birthdays. If this project brought a smile to someone special, consider giving it a ⭐!
</div>
