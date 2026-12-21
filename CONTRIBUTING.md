# Contributing to Birthday 3D Story

Thank you for your interest in contributing to **Birthday 3D Story**! Every improvement — from bug fixes and performance tweaks to new 3D effects, music themes, and language translations — is welcome.

## Getting Started

1. Fork the repository and clone it locally:
   ```bash
   git clone https://github.com/<your-username>/birthday-3d-story.git
   cd birthday-3d-story
   ```
2. Start a local static server for `birthday-3d/`:
   ```bash
   npx serve birthday-3d -l 8081
   ```
3. Create a feature branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```

## Guidelines

- Keep `birthday-3d/` **zero-build** (plain ES Modules + CSS) so anyone can fork and host it effortlessly on GitHub Pages or any static host.
- Test on both desktop and mobile viewports (touch orbit, modal layouts, and WebGL performance).
- Avoid committing personal photos, private audio files, or sensitive personal data.
- Keep pull requests focused and include a short description (and screenshot/GIF for visual changes).

## Ideas for Contributions

- 🌐 Multi-language support (English / Vietnamese / Japanese / etc. switcher)
- 🎵 Additional procedural Web Audio melodies (piano, lo-fi chime, acoustic harp)
- 🎂 Customizable cake themes & candle counts
- 🎆 Extra firework shapes (hearts, stars, text bursts)
- 📱 Mobile gyroscope / tilt parallax support

## Submitting a Pull Request

1. Push your branch to your fork.
2. Open a Pull Request against `main` with a clear title and summary.
