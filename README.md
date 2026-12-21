<div align="center">

# 🎂✨ Birthday 3D Story

**An interactive 3D birthday & love story experience built with Three.js, Web Audio API, and zero build tools.**

*Turn on the lights, blow out 3D candles with your microphone, launch sky lanterns with personal wishes, flip 3D Polaroid memories, and unseal a wax-sealed birthday letter.*

[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b.svg?style=for-the-badge)](./LICENSE)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-000000.svg?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-ES%20Modules-f7df1e.svg?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Zero Build](https://img.shields.io/badge/Build-Zero%20Config-10b981.svg?style=for-the-badge)](#quick-start)

<br />

<img src="./docs/screenshots/hero-celebration.png" alt="Birthday 3D Story — Interactive 3D Birthday Cake, Balloons, Confetti & Rose Petals" width="100%" />

<p><em>Interactive 3D birthday celebration with blooming stage lights, lettered balloons, falling rose petals, confetti, and heart fireworks.</em></p>

[Screenshots](#-preview-gallery) • [Features](#-features) • [9-Chapter Story](#-9-chapter-interactive-story) • [Quick Start](#-quick-start) • [Personalize](#-personalization) • [Deploy](#-deploy)

</div>

---

## 📸 Preview Gallery

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/cake-candles.png" alt="3D Birthday Cake with Glowing Candles and Mic Blowout" />
      <br />
      <strong>🕯️ 3D Cake & Microphone Candle Blowout</strong>
      <br />
      <sub>Make a wish and blow out the candles using your mic or a tap</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/lanterns-polaroids.png" alt="3D Orbiting Polaroid Gallery and Floating Sky Lanterns" />
      <br />
      <strong>🏮 Sky Lanterns & 3D Polaroid Gallery</strong>
      <br />
      <sub>Flip 6 Polaroids for back-side notes & tap drifting lanterns</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./docs/screenshots/hero-celebration.png" alt="Fireworks, Confetti and Falling Rose Petals" />
      <br />
      <strong>🎆 Fireworks, Balloons & Rose Petals</strong>
      <br />
      <sub>Tap the sky for fireworks, bounce balloons & count days together</sub>
    </td>
    <td width="50%" align="center">
      <img src="./docs/screenshots/wax-seal-envelope.png" alt="Wax-Seal Red Envelope Ritual" />
      <br />
      <strong>💌 Wax-Seal Envelope & Voice Letter</strong>
      <br />
      <sub>Break the wax seal to open a glassmorphic letter + voice note</sub>
    </td>
  </tr>
</table>

---

## ✨ Overview

**Birthday 3D Story** (`birthday-3d-story`) turns a birthday greeting into a cinematic, interactive 3D celebration right in the browser. Every detail — recipient name, anniversary day counter, 6 Polaroid photos, sky-lantern notes, and an optional voice recording — can be customized live in the browser or shared via URL parameters.

This repository includes two experiences:
- **`birthday-3d/`** — The flagship **3D interactive story** built with Three.js (`UnrealBloomPass`, `ACESFilmicToneMapping`, `RoomEnvironment`, procedural watercolor Polaroids, Web Audio music box synth, and real-time microphone candle blowing).
- **`birthday/`** — The **classic 2D CSS3/jQuery** birthday animation (original work by [ayusharma/birthday](https://github.com/ayusharma/birthday)) included as inspiration and a lightweight fallback.

---

## 🌟 Features

- **🎇 Full 360° Interactive 3D Stage** — Smooth OrbitControls camera choreography across 9 chapters with PBR lighting and soft bloom glow.
- **🕯️ Blow Out Candles with Your Mic** — Light the multi-tier 3D cake and blow out the flames by **blowing into your microphone** (real-time Web Audio RMS detection) or clicking the flames.
- **🏮 Floating Sky Lanterns & Custom Wishes** — Tap drifting lanterns to read *"Things I love about you"* notes, or type a wish and release your own glowing lantern into the starry sky.
- **🖼️ 3D Flip Polaroid Memory Gallery** — 6 orbiting Polaroid cards with built-in procedural watercolor art (zero broken images), or upload your own photos with dates & hidden back-side notes.
- **💌 Wax-Seal Red Envelope & Voice Message** — Break the heart wax seal to reveal a typed glassmorphic letter, with an optional **attached voice recording** that automatically ducks the background music.
- **🎹 Dual Audio Engine** — Switch seamlessly between a procedural **Web Audio Music Box ballad** (`Fmaj7 → Dm7 → Bbmaj7 → C7`) and a custom **MP3 track** (`assets/hbd.mp3`).
- **✏️ Live In-Browser Customizer** — Click ✏️ to edit everything (names, banner text, anniversary date, wishes, lantern messages, voice audio, and 6 Polaroids) and generate a shareable link in one click.

---

## 📖 9-Chapter Interactive Story

| # | Chapter | Experience |
| :-: | :--- | :--- |
| 1 | **Intro** | Pitch-dark stage with a quiet invitation to turn on the lights. |
| 2 | **Lights** | Warm stage & fairy lights illuminate the room; 360° orbit unlocks. |
| 3 | **Music** | Romantic music box melody (or MP3) fades in smoothly. |
| 4 | **Decorate** | 3D celebratory bunting banner drops in with custom text. |
| 5 | **Balloons** | Interactive lettered balloons float up (`H B D ♥` + recipient name). |
| 6 | **Cake** | Multi-tier dripping 3D birthday cake appears center stage. |
| 7 | **Candles** | Candles ignite — make a wish and blow them out via **Mic** or click. |
| 8 | **Celebrate** | Fireworks burst, confetti & rose petals fall, tap sky for more fireworks. |
| 9 | **Memories & Letter** | Orbiting 3D Polaroid gallery, glowing sky lanterns, and wax-sealed letter. |

---

## 🚀 Quick Start

Zero bundler or build step required — `birthday-3d/` loads Three.js via ES Module import maps (`jsDelivr` CDN), so any static server runs it immediately.

```bash
# 1. Clone the repository
git clone https://github.com/hoangmanhtruong-dev/birthday-3d-story.git
cd birthday-3d-story

# 2. Start a local static server (Node.js)
npx serve birthday-3d -l 8081

# Or with Python 3
python -m http.server 8081 --directory birthday-3d
```

Open **http://localhost:8081** in your browser. 🎉

> [!TIP]
> To preview the classic 2D version instead, run `npx serve birthday -l 8081`.

---

## 🎨 Personalization

### 1. In-Browser Customizer *(Fastest)*
Click the **✏️** button in the top-right corner to edit names, banner text, anniversary date, wishes, voice recording, 6 Polaroid photos (auto-compressed in `localStorage`), and lantern messages — then click **🔗 Copy link**.

### 2. Shareable URL Parameters
Send a personalized link directly without touching any code:

```text
https://your-site.example/?name=Linh&from=Truong&since=2024-06-15&msg=Happy%20Birthday!|Wishing%20you%20all%20the%20happiness
```

| Parameter | Description | Example |
| :--- | :--- | :--- |
| `name` | Recipient name (also shapes the 3D balloon letters) | `name=Minh%20Anh` |
| `from` | Sender signature at the bottom of the letter | `from=Your%20Love` |
| `since` | Anniversary date (`YYYY-MM-DD`) for the love counter | `since=2024-06-15` |
| `msg` | Letter lines separated by `\|` or newlines | `msg=Line%201\|Line%202` |

### 3. Static Files *(Best for Hosting Your Own Permanent Gift)*
1. Drop up to 6 photos into `birthday-3d/assets/photos/` (e.g., `photo1.jpg` … `photo6.jpg`).
2. Update `DEFAULT_PHOTOS`, `DEFAULT_CONFIG`, and `DEFAULT_LANTERN_MESSAGES` in [`birthday-3d/js/config.js`](./birthday-3d/js/config.js).
3. *(Optional)* Replace `birthday-3d/assets/hbd.mp3` with your own song, or add `birthday-3d/assets/voice.mp3` and set `voiceDataUrl: './assets/voice.mp3'`.

---

## 📁 Project Structure

```text
birthday-3d-story/
├── birthday-3d/                # Flagship 3D Three.js experience
│   ├── index.html              # Entry page, modals & Three.js import map
│   ├── styles.css              # Glassmorphic UI, wax-seal envelope & Polaroid flip
│   ├── package.json            # Metadata & local dev scripts
│   ├── assets/
│   │   ├── hbd.mp3             # Optional MP3 background track
│   │   └── photos/             # Drop custom Polaroid photos here
│   └── js/
│       ├── main.js             # 9-chapter state machine, UI & mic detection
│       ├── scene.js            # Three.js renderer, camera, OrbitControls, UnrealBloom
│       ├── stage.js            # Room lighting, fairy lights & 3D bunting banner
│       ├── cake.js             # Multi-tier 3D cake, animated flames & smoke
│       ├── balloons.js         # Interactive floating letter balloons
│       ├── lanterns.js         # Sky lanterns, shooting stars & wish release
│       ├── memories.js         # 3D orbiting Polaroid frames & watercolor art
│       ├── particles.js        # Fireworks, confetti & falling rose petals
│       ├── audio.js            # Web Audio music box synth, MP3 & voice ducking
│       └── config.js           # Defaults, localStorage persistence & URL params
├── birthday/                   # Classic 2D CSS3/jQuery version (by Ayush Sharma)
├── docs/screenshots/           # README preview screenshots
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## 🌐 Deploy

Because `birthday-3d/` is 100% static with zero build step, you can host it free in under a minute:

- **GitHub Pages**: Fork → **Settings → Pages** → deploy from `main`, then visit `https://<username>.github.io/birthday-3d-story/birthday-3d/`.
- **Vercel / Netlify / Cloudflare Pages**: Import the repo and set the **Root Directory** (or publish directory) to `birthday-3d`.

---

## 🤝 Contributing

Contributions, translations (e.g. English / multilingual UI toggle), new 3D scenes, and bug fixes are very welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) to get started.

---

## 🙏 Credits & License

- **3D Experience (`birthday-3d/`)**: Created by [Hoang Manh Truong](https://github.com/hoangmanhtruong-dev) under the [MIT License](./LICENSE).
- **Classic 2D Version (`birthday/`)**: Originally created by [Ayush Sharma](https://github.com/ayusharma/birthday) under the `WTFPL` license — included here as inspiration and reference.
- Built with [Three.js](https://threejs.org/) and the native Web Audio API.

---

<div align="center">
  Made with ❤️ for unforgettable birthdays. If this project made someone smile, consider leaving a ⭐!
</div>
