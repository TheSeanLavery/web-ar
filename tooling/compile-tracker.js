/**
 * compile-tracker.js
 *
 * Automates the MindAR image target compilation pipeline using Playwright.
 *
 * What it does:
 * 1. Opens the official MindAR compiler at hiukim.github.io/mind-ar-js-doc/tools/compile/
 * 2. Uploads the art tracker PNG (or a custom image via --image flag)
 * 3. Waits for the TFJS/WebGL feature extraction to complete
 * 4. Intercepts the Download button and saves targets.mind directly into ../
 *    (the web-ar project root, next to index.html where MindAR expects it)
 *
 * Usage:
 *   node compile-tracker.js                          → compiles ../assets/art-tracker.png
 *   node compile-tracker.js --image ./my-art.png     → compiles a custom image
 *   node compile-tracker.js --headed                 → shows the browser (useful for debugging)
 *
 * Output:
 *   ../targets.mind   ← consumed by index.html's mindar-image="imageTargetSrc: ./targets.mind"
 *
 * Why Playwright?
 *   MindAR's compiler uses WebGL + TensorFlow.js and runs entirely in the browser.
 *   Running it in Node.js requires polyfilling HTMLImageElement, WebGL context,
 *   and multiple TFJS browser dependencies — fragile and version-locked.
 *   Using the official hosted tool via Playwright is production-grade and always
 *   uses the exact same code as the manual workflow.
 */

const { chromium }  = require('playwright');
const path          = require('path');
const fs            = require('fs');

// ─── CLI arg parsing ─────────────────────────────────────────────────────────

const args   = process.argv.slice(2);
const headed = args.includes('--headed');

const imageArgIdx = args.indexOf('--image');
const imagePath   = imageArgIdx !== -1 && args[imageArgIdx + 1]
  ? path.resolve(args[imageArgIdx + 1])
  : path.resolve(__dirname, '..', 'assets', 'art-tracker.png');

const outputPath = path.resolve(__dirname, '..', 'targets.mind');

// ─── Validation ──────────────────────────────────────────────────────────────

if (!fs.existsSync(imagePath)) {
  console.error(`\n❌ Image not found: ${imagePath}`);
  console.error(`   Pass a valid path with: node compile-tracker.js --image ./your-art.png\n`);
  process.exit(1);
}

const imageSize = (fs.statSync(imagePath).size / 1024).toFixed(0);
console.log(`\n🖼  Web AR Tracker Compiler`);
console.log(`   Image : ${imagePath} (${imageSize}KB)`);
console.log(`   Output: ${outputPath}`);
console.log(`   Mode  : ${headed ? 'headed (visual)' : 'headless'}\n`);

// ─── Main compiler automation ─────────────────────────────────────────────────

async function main() {
  const browser = await chromium.launch({
    headless: false, // Required for reliable WebGL execution with MindAR
    args: [
      '--enable-webgl',
      '--ignore-gpu-blocklist'
    ],
  });

  const context = await browser.newContext({
    // Large viewport so the MindAR compiler UI renders properly
    viewport: { width: 1280, height: 900 },
    // Intercept the file download
    acceptDownloads: true,
  });

  const page = await context.newPage();

  // ── Log any console errors for debugging ─────────────────────────────────
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.warn(`  [browser error] ${msg.text().substring(0, 120)}`);
    }
  });

  // ── Step 1: Navigate to the MindAR compiler ──────────────────────────────
  console.log('🌐 Opening MindAR compiler...');
  await page.goto('https://hiukim.github.io/mind-ar-js-doc/tools/compile/', {
    waitUntil: 'networkidle',
    timeout: 30_000,
  });

  // ── Step 2: Upload the art tracker image ─────────────────────────────────
  console.log('📤 Uploading tracker image...');

  // Use Playwright's file chooser to simulate proper drag/click interaction
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser', { timeout: 15_000 }),
    page.locator('button.dz-button').click(),
  ]);
  await fileChooser.setFiles(imagePath);
  await page.waitForTimeout(1500); // allow dropzone to register the file

  // ── Step 3: Click "Start" to begin compilation ───────────────────────────
  console.log('⚙️  Starting compilation (this takes 15–90s depending on image complexity)...');

  await page.locator('button.startButton_OY2G').click();

  // ── Step 4: Wait for compilation to complete ────────────────────────────
  console.log('⏳ Waiting for feature extraction...');

  let downloadReady = false;
  let saveTask = null;

  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(3000);
    const state = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button')).map(b => b.textContent.trim()).filter(t=>t);
      return { btns };
    });
    
    // Check if the "Download compiled" button appeared
    const hasDownload = state.btns.some(t => /download/i.test(t));
    if (hasDownload) {
      downloadReady = true;
      console.log('✅ Compilation complete!');
      console.log('⬇️  Downloading targets.mind...');

      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 30_000 }),
        page.locator('button').filter({ hasText: /download/i }).first().click(),
      ]);

      // ── Step 5: Save to the project root ────────────────────────────────────
      await download.saveAs(outputPath);
      break;
    }
  }

  if (!downloadReady) {
      throw new Error("Compilation timed out or Download button never appeared.");
  }

  const outputSize = (fs.statSync(outputPath).size / 1024).toFixed(0);

  await browser.close();

  console.log(`\n🎉 Done! targets.mind saved (${outputSize}KB)`);
  console.log(`   → ${outputPath}`);
  console.log(`\n💡 Next steps:`);
  console.log(`   1. cd ..`);
  console.log(`   2. Open display.html on your desktop`);
  console.log(`   3. Serve index.html over HTTPS and point your phone camera at the art\n`);
}

main().catch(err => {
  console.error(`\n❌ Compilation failed: ${err.message}`);
  if (err.message.includes('timeout')) {
    console.error(`   Tip: Try running with --headed to see what the browser is doing.`);
    console.error(`        node compile-tracker.js --headed\n`);
  }
  process.exit(1);
});
