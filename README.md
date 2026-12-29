# Israel Batista — Interactive SecOps Portfolio (`israelbatistaalmanzar.github.io`)

Lightweight, build-free portfolio inspired by the abyssal navy aesthetic of **Pokémon Sapphire (GBA)** paired with clean corporate cybersecurity engineering UX.

- **Stack:** Semantic HTML5, modern CSS3, vanilla ES6 JavaScript (IIFE, `file://`-safe), Canvas 2D dual-depth bubbles, and an original inline SVG **Cyber Guardian / Digital SOC Shield**.
- **Performance:** Zero frameworks, GPU-composited animations (`transform` / `opacity`), DPR capped at `2`, automatic `visibilitychange` loop pause (`0% CPU` in background tabs), and `prefers-reduced-motion` support.
- **Audio:** Muted by default. Optional subtle UI tones activate only after explicit click on the `SFX` button.

## Project Structure

```text
├── index.html          # 7-layer Title Screen, modular #hero-visual-slot, portfolio shell
├── css/styles.css      # Brand tokens, logo sheen, palette cycling, responsive layout
├── js/bubbles.js       # Dual-depth Canvas 2D bubble engine (<= 32 bubbles desktop / 20 mobile)
├── js/app.js           # State machine, keyboard navigation, optional audio, config flags
├── assets/             # Upload Israel_Batista_CV.pdf (and optional future hero-desk.webp)
└── README.md
```

## Run Locally

No build step or package manager required:

- **Direct open:** Double-click `index.html` in your browser (`file://` works out of the box).
- **Optional static server:**
  ```powershell
  python -m http.server 8080
  ```
  Then open `http://localhost:8080`.

## Deploy to GitHub Pages

1. Push all files to the `main` branch of your `israelbatistaalmanzar.github.io` repository.
2. In GitHub, go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. Your site will publish at `https://israelbatistaalmanzar.github.io/`.

## Customization & Domain Options

### 1. CV PDF & Contact Email (configured)
- `assets/Israel_Batista_CV.pdf` is already installed and linked from the **Download CV (PDF)** button in `Hire Me`.
- Contact email is assembled dynamically at runtime in `js/data.js` (opens mail client and copies to clipboard on click; not exposed in plain-text HTML).

### 2. Custom domain (`israelbatistaalmanzar.dev`)
By default, this repository publishes free at `https://israelbatistaalmanzar.github.io/`. If you later purchase `israelbatistaalmanzar.dev`:
1. Add a `CNAME` file in the repo root containing `israelbatistaalmanzar.dev`.
2. Configure the four GitHub Pages `A` records (or `CNAME` for `www`) at your registrar and enable **Enforce HTTPS** in **Settings → Pages**.

### 3. Swap the SVG hero for a real `.webp` photo (future phase)
The hero visual lives inside `#hero-visual-slot` in `index.html` (`data-hero-mode="svg"`). To switch to a double-exposure desk photo later without changing the 7-layer layout:
1. Save an optimized image as `assets/hero-desk.webp`.
2. Change `data-hero-mode="svg"` to `data-hero-mode="photo"`.
3. Replace (or hide) `#guardian-svg` and uncomment the `.hero-photo-layer` block already prepared inside `#hero-visual-slot`.

### 4. Enable the future 3-act intro trailer hook
Open `js/app.js` and set:
```js
const ENABLE_INTRO_TRAILER = true;
```
Render your sequence inside `#intro-trailer-slot` in `index.html`. The **SKIP** button and keyboard shortcuts (`Enter`, `Space`, `Escape`) already route cleanly to `TITLE_IDLE`.
