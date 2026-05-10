# Web AR Image Tracking

Welcome to the **Natural Image Tracking (NFT)** AR module! We’ve abandoned basic barcodes and upgraded to **MindAR**, an open-source engine that allows you to use physical paintings, business cards, or any flat image as an Augmented Reality tracker.

## First: Generating the Tracking Target (.mind)

Before this project will run, the computer vision engine needs a mathematical map of the art tracker. I have generated a highly-textured, abstract geometric painting for you to use in `assets/art-tracker.png`. You must compile it:

1. Open your browser and go to the official MindAR compiler: **[MindAR Compile Tool](https://hiukim.github.io/mind-ar-js-doc/tools/compile/)**
2. Upload the `assets/art-tracker.png` file from this folder.
3. Click **Start**. The tool will extract high-contrast feature points across the image.
4. Click **Download**, rename the file to `targets.mind`, and drop it directly in the root of this folder (next to `index.html`).

## Getting Started

1. Open `display.html` on your desktop screen. This will cleanly show the abstract art fullscreen so you can track it with your phone without needing to print it immediately.
2. In the interactive hub, click on the **Web AR** project card (which ensures that `index.html` is running over a secure domain so your camera is accessible).
3. On your phone, load up the Web AR hub and point your camera at the art on your computer screen.

## Experimentation Prompts

- **Your Own Art:** Take a high-resolution photo of a painting you created. Compile it into a `.mind` file, replace `targets.mind`, and point your phone at the physical canvas on your wall.
- **Occlusion:** Can you create an invisible 3D plane (`material="colorWrite: false"`) that perfectly matches the physical depth of the canvas, so it looks like digital objects are coming from *behind* the painting?
