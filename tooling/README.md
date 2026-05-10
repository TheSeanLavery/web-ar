# Web AR Tooling

Local automation tools for the Web AR image tracking project.

## `compile-tracker.js`

Automates compiling your tracker image into the `targets.mind` file that MindAR needs — **no manual browser steps required**.

Instead of manually dragging files into the MindAR web compiler, this script uses Playwright to do it for you: opens the official compiler, uploads the art, waits for WebGL feature extraction to finish, and saves `targets.mind` directly into the project root.

### Setup

```bash
cd projects/web-ar/tooling
npm install
```

### Compile the default art tracker

```bash
node compile-tracker.js
```

Compiles `../assets/art-tracker.png` → saves `../targets.mind`  
Takes **15–60 seconds** depending on your machine.

### Compile a custom image

```bash
node compile-tracker.js --image /path/to/your-painting.jpg
```

### Headed mode (watch it happen in the browser)

```bash
node compile-tracker.js --headed
```

Opens a visible Chromium window so you can see every step of the compilation.

---

## What makes a good tracker image?

MindAR's feature extractor (based on TFJS/FREAKDescriptors) looks for:

| Property | Why it matters |
|---|---|
| **High contrast edges** | More FREAK keypoints → more robust tracking |
| **Asymmetric composition** | Prevents 180° rotation ambiguity |
| **Rich texture** | Uniform color areas have zero trackable features |
| **Flat, non-reflective surface** | Avoids specular interference in real-world lighting |

The provided `art-tracker.png` is a procedurally generated abstract with >500 high-contrast feature points — ideal for robust tracking in varied lighting conditions.

---

## After compiling

1. Open `display.html` on your desktop — it shows the tracker image fullscreen
2. Serve the project via `node ../../launcher.js web-ar`
3. Open the URL on your phone (must be on the same WiFi, or use ngrok for HTTPS)
4. Point your phone camera at the art on your screen
