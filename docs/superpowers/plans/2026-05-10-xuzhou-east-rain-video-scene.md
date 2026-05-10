# Xuzhou East Rain Video Scene Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a desktop-first static webpage that simulates a realistic rainy-night aerial video of Xuzhou East Railway Station with looping train movement.

**Architecture:** The page is a single static `index.html` using a generated local bitmap background and one Canvas overlay for all motion. A small Node-based verification script checks the static asset contract, and browser verification confirms the scene renders and animates.

**Tech Stack:** HTML, CSS, vanilla JavaScript Canvas 2D, local PNG asset, Node.js built-in modules for verification.

---

## File Structure

- Create: `assets/station-bg.png`
  - Generated 16:9 realistic background image used by the page.
- Create: `index.html`
  - Owns page structure, full-screen styling, background image placement, Canvas rendering, train timelines, rain, reflections, video noise, reduced-motion behavior, and resize handling.
- Create: `tests/verify-static-page.mjs`
  - Uses Node built-in `fs` assertions to verify expected files, markup hooks, asset references, and key animation constructs.
- Modify: `.gitignore`
  - Already includes `.superpowers/`; no further modification expected unless generated local artifacts need exclusion.

## Task 1: Background Asset

**Files:**
- Create: `assets/station-bg.png`

- [ ] **Step 1: Create the asset directory**

Run:

```powershell
New-Item -ItemType Directory -Force 'assets' | Out-Null
```

Expected: command exits successfully and `assets` exists.

- [ ] **Step 2: Generate the realistic background image**

Use the image generation tool with this exact prompt:

```text
Photorealistic fixed aerial surveillance video frame of Xuzhou East Railway Station at night during heavy rain, high overhead view looking down over many parallel railway tracks and long station platforms, wet reflective concrete, bright station canopy lights, dark city edges, several empty track lanes visible, cinematic low-light realism, rain haze, realistic lens moisture, no text, no logo, no people visible, 16:9 composition, space for animated trains on the tracks, ultra detailed, natural colors, documentary video still
```

Save the resulting PNG to:

```text
assets/station-bg.png
```

Expected: `assets/station-bg.png` exists and is a landscape PNG.

- [ ] **Step 3: Verify the asset exists**

Run:

```powershell
Get-Item 'assets\station-bg.png' | Select-Object Name, Length
```

Expected: output includes `station-bg.png` and `Length` is greater than `100000`.

- [ ] **Step 4: Commit**

Run:

```bash
git add assets/station-bg.png
git commit -m "Add Xuzhou East station background asset"
```

Expected: commit succeeds. If Git identity is not configured, set repository-local identity first with:

```bash
git config user.name "Codex"
git config user.email "codex@example.local"
```

## Task 2: Static Page Shell

**Files:**
- Create: `index.html`
- Test: `tests/verify-static-page.mjs`

- [ ] **Step 1: Write the failing static-page verification script**

Create `tests/verify-static-page.mjs` with:

```js
import { readFileSync, statSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const asset = statSync("assets/station-bg.png");

assert(asset.size > 100000, "station background image should exist and be non-trivial");
assert(html.includes('<canvas id="scene"'), "page should include the scene canvas");
assert(html.includes("assets/station-bg.png"), "page should reference the local background asset");
assert(html.includes("requestAnimationFrame"), "page should use a frame loop");
assert(html.includes("prefers-reduced-motion"), "page should respect reduced-motion preferences");
assert(html.includes("const TRACKS"), "page should define track geometry");
assert(html.includes("const TRAINS"), "page should define train timelines");
assert(!/<h1|<h2|<p|button|nav/i.test(html), "page should not include visible explanatory UI");

console.log("static page contract ok");
```

- [ ] **Step 2: Run the test to verify it fails**

Run:

```powershell
node tests\verify-static-page.mjs
```

Expected: FAIL with an error mentioning that `index.html` cannot be found.

- [ ] **Step 3: Create the full-screen HTML shell**

Create `index.html` with the document, background image, Canvas, and CSS foundation:

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>徐州东站夜雨轨道</title>
  <style>
    :root {
      color-scheme: dark;
      --frame-width: 100vw;
      --frame-height: 56.25vw;
    }

    * {
      box-sizing: border-box;
    }

    html,
    body {
      width: 100%;
      height: 100%;
      margin: 0;
      overflow: hidden;
      background: #020308;
    }

    body {
      display: grid;
      place-items: center;
    }

    .video-frame {
      position: relative;
      width: 100vw;
      height: min(100vh, var(--frame-height));
      min-height: 100vh;
      overflow: hidden;
      background: #020308;
      isolation: isolate;
    }

    .video-frame::before {
      content: "";
      position: absolute;
      inset: -3%;
      background:
        linear-gradient(180deg, rgba(3, 7, 18, 0.16), rgba(2, 6, 23, 0.38)),
        url("assets/station-bg.png") center / cover no-repeat;
      filter: contrast(1.08) saturate(0.82) brightness(0.72);
      transform: scale(1.02);
      z-index: 0;
    }

    .video-frame::after {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(ellipse at center, transparent 48%, rgba(0, 0, 0, 0.42) 100%),
        repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.025) 0 1px, transparent 1px 4px);
      mix-blend-mode: soft-light;
      z-index: 2;
    }

    #scene {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
    }

    @media (max-aspect-ratio: 16 / 9) {
      .video-frame {
        width: 177.7778vh;
        height: 100vh;
      }
    }
  </style>
</head>
<body>
  <main class="video-frame" aria-label="徐州东站夜雨轨道动态画面">
    <canvas id="scene"></canvas>
  </main>
  <script>
    const canvas = document.getElementById("scene");
    const ctx = canvas.getContext("2d", { alpha: true });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    window.addEventListener("resize", resize, { passive: true });
    resize();
  </script>
</body>
</html>
```

- [ ] **Step 4: Run the test to verify the expected partial failure**

Run:

```powershell
node tests\verify-static-page.mjs
```

Expected: FAIL with `page should use a frame loop`, because animation is not implemented yet.

- [ ] **Step 5: Commit**

Run:

```bash
git add index.html tests/verify-static-page.mjs
git commit -m "Add static rain scene page shell"
```

Expected: commit succeeds.

## Task 3: Canvas Scene Geometry And Rain

**Files:**
- Modify: `index.html`
- Test: `tests/verify-static-page.mjs`

- [ ] **Step 1: Add track and rain code**

In the `index.html` `<script>`, after `resize();`, add:

```js
const TRACKS = [
  { y: 0.18, x1: -0.05, x2: 1.05, width: 2.5, glow: 0.36 },
  { y: 0.25, x1: -0.05, x2: 1.05, width: 2.1, glow: 0.26 },
  { y: 0.32, x1: -0.05, x2: 1.05, width: 2.3, glow: 0.31 },
  { y: 0.40, x1: -0.05, x2: 1.05, width: 2.0, glow: 0.22 },
  { y: 0.48, x1: -0.05, x2: 1.05, width: 2.4, glow: 0.34 },
  { y: 0.56, x1: -0.05, x2: 1.05, width: 2.0, glow: 0.24 },
  { y: 0.64, x1: -0.05, x2: 1.05, width: 2.5, glow: 0.38 },
  { y: 0.72, x1: -0.05, x2: 1.05, width: 2.1, glow: 0.24 },
  { y: 0.80, x1: -0.05, x2: 1.05, width: 2.2, glow: 0.29 },
  { y: 0.88, x1: -0.05, x2: 1.05, width: 2.0, glow: 0.2 }
];

const rainDrops = Array.from({ length: reduceMotion ? 120 : 420 }, (_, index) => ({
  x: (index * 97 % 1000) / 1000,
  y: (index * 193 % 1000) / 1000,
  z: 0.45 + ((index * 37) % 100) / 100,
  speed: 0.55 + ((index * 53) % 100) / 115
}));

function frameSize() {
  const rect = canvas.getBoundingClientRect();
  return { width: rect.width, height: rect.height };
}

function drawTrackHighlights(width, height, time) {
  ctx.save();
  ctx.lineCap = "round";
  for (const track of TRACKS) {
    const y = track.y * height;
    const pulse = 0.5 + Math.sin(time * 0.0014 + track.y * 17) * 0.5;
    ctx.strokeStyle = `rgba(202, 218, 235, ${0.1 + track.glow * 0.32 * pulse})`;
    ctx.lineWidth = track.width;
    ctx.beginPath();
    ctx.moveTo(track.x1 * width, y);
    ctx.lineTo(track.x2 * width, y + height * 0.015);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 220, 142, ${0.035 + track.glow * 0.055})`;
    ctx.lineWidth = track.width + 10;
    ctx.beginPath();
    ctx.moveTo(track.x1 * width, y + 10);
    ctx.lineTo(track.x2 * width, y + height * 0.015 + 10);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRain(width, height, time) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.globalCompositeOperation = "screen";
  for (const drop of rainDrops) {
    const fall = (drop.y + time * 0.00013 * drop.speed) % 1.16;
    const x = ((drop.x + time * 0.000035 * drop.z) % 1.12) * width - width * 0.08;
    const y = fall * height - height * 0.08;
    const len = (18 + drop.z * 34) * (reduceMotion ? 0.45 : 1);
    ctx.strokeStyle = `rgba(185, 211, 232, ${0.07 + drop.z * 0.13})`;
    ctx.lineWidth = 0.55 + drop.z * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - len * 0.34, y + len);
    ctx.stroke();
  }
  ctx.restore();
}
```

- [ ] **Step 2: Add the animation loop**

Still in the `index.html` `<script>`, below the rain code, add:

```js
function render(time) {
  const { width, height } = frameSize();
  ctx.clearRect(0, 0, width, height);
  drawTrackHighlights(width, height, time);
  drawRain(width, height, time);
  requestAnimationFrame(render);
}

requestAnimationFrame(render);
```

- [ ] **Step 3: Run the static test**

Run:

```powershell
node tests\verify-static-page.mjs
```

Expected: FAIL with `page should define train timelines`.

- [ ] **Step 4: Commit**

Run:

```bash
git add index.html
git commit -m "Add rain and rail canvas rendering"
```

Expected: commit succeeds.

## Task 4: Train Timelines And Motion

**Files:**
- Modify: `index.html`
- Test: `tests/verify-static-page.mjs`

- [ ] **Step 1: Add train definitions**

In the `index.html` `<script>`, after the `TRACKS` constant, add:

```js
const TRAINS = [
  { track: 0, mode: "stopped", start: 0.18, length: 0.22, color: "#cfd7df", accent: "#e11d48", phase: 0 },
  { track: 2, mode: "entering", start: -0.22, end: 0.34, length: 0.18, duration: 18000, offset: 2000, color: "#dbe4ec", accent: "#f43f5e" },
  { track: 3, mode: "empty" },
  { track: 4, mode: "leaving", start: 0.42, end: 1.16, length: 0.2, duration: 16000, offset: 5200, color: "#ccd6df", accent: "#fb7185" },
  { track: 5, mode: "passing", start: -0.38, end: 1.24, length: 0.32, duration: 7200, offset: 1200, color: "#e4e9ee", accent: "#f97316" },
  { track: 6, mode: "stopped", start: 0.56, length: 0.24, color: "#c8d2dc", accent: "#ef4444", phase: 1.8 },
  { track: 7, mode: "entering", start: 1.18, end: 0.66, length: 0.16, duration: 22000, offset: 9000, color: "#d7e0e8", accent: "#f43f5e", reverse: true },
  { track: 8, mode: "passing", start: 1.18, end: -0.36, length: 0.28, duration: 6400, offset: 4500, color: "#f1f5f9", accent: "#facc15", reverse: true },
  { track: 9, mode: "empty" }
];
```

- [ ] **Step 2: Add train drawing helpers**

In the `index.html` `<script>`, above `function render(time)`, add:

```js
function easeOutCubic(value) {
  return 1 - Math.pow(1 - value, 3);
}

function easeInCubic(value) {
  return value * value * value;
}

function timelinePosition(train, time) {
  if (train.mode === "stopped") {
    return train.start;
  }

  const duration = reduceMotion ? train.duration * 2.8 : train.duration;
  const raw = ((time + train.offset) % duration) / duration;
  const eased = train.mode === "entering" ? easeOutCubic(raw) : train.mode === "leaving" ? easeInCubic(raw) : raw;
  return train.start + (train.end - train.start) * eased;
}

function drawTrain(train, width, height, time) {
  if (train.mode === "empty") return;

  const track = TRACKS[train.track];
  const y = track.y * height + height * 0.007;
  const x = timelinePosition(train, time) * width;
  const trainLength = train.length * width;
  const trainHeight = Math.max(8, height * 0.024);
  const reverse = train.reverse || train.end < train.start;
  const speedBlur = train.mode === "passing" ? 1 : 0;
  const flicker = 0.72 + Math.sin(time * 0.006 + (train.phase || 0)) * 0.18;

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  if (speedBlur) {
    const trail = reverse ? trainLength * 0.72 : -trainLength * 0.72;
    const gradient = ctx.createLinearGradient(x + trail, y, x, y);
    gradient.addColorStop(0, "rgba(255,255,255,0)");
    gradient.addColorStop(1, "rgba(214,226,238,0.52)");
    ctx.fillStyle = gradient;
    ctx.fillRect(Math.min(x, x + trail), y - trainHeight * 0.8, Math.abs(trail) + trainLength, trainHeight * 2.4);
  }

  ctx.shadowBlur = train.mode === "passing" ? 26 : 14;
  ctx.shadowColor = "rgba(219, 234, 254, 0.42)";
  ctx.fillStyle = train.color;
  roundRect(x, y - trainHeight / 2, trainLength, trainHeight, trainHeight / 2);
  ctx.fill();

  ctx.fillStyle = train.accent;
  const accentX = reverse ? x + trainLength * 0.05 : x + trainLength * 0.78;
  roundRect(accentX, y - trainHeight / 2, trainLength * 0.17, trainHeight, trainHeight / 3);
  ctx.fill();

  const lampX = reverse ? x - trainLength * 0.06 : x + trainLength * 1.04;
  const lamp = ctx.createRadialGradient(lampX, y, 0, lampX, y, trainLength * 0.2);
  lamp.addColorStop(0, `rgba(255, 244, 196, ${0.45 * flicker})`);
  lamp.addColorStop(1, "rgba(255, 244, 196, 0)");
  ctx.fillStyle = lamp;
  ctx.beginPath();
  ctx.arc(lampX, y, trainLength * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "rgba(244, 246, 248, 0.8)";
  roundRect(x, y + trainHeight * 0.95, trainLength, trainHeight * 0.56, trainHeight / 3);
  ctx.fill();
  ctx.restore();
}

function roundRect(x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
```

- [ ] **Step 3: Render trains between rail highlights and rain**

Update `render(time)` to:

```js
function render(time) {
  const { width, height } = frameSize();
  ctx.clearRect(0, 0, width, height);
  drawTrackHighlights(width, height, time);
  for (const train of TRAINS) {
    drawTrain(train, width, height, time);
  }
  drawRain(width, height, time);
  requestAnimationFrame(render);
}
```

- [ ] **Step 4: Run the static test**

Run:

```powershell
node tests\verify-static-page.mjs
```

Expected: PASS and output `static page contract ok`.

- [ ] **Step 5: Commit**

Run:

```bash
git add index.html tests/verify-static-page.mjs
git commit -m "Animate train states on station tracks"
```

Expected: commit succeeds.

## Task 5: Video Realism Effects

**Files:**
- Modify: `index.html`
- Test: `tests/verify-static-page.mjs`

- [ ] **Step 1: Add sensor-noise and lens-smear helpers**

In the `index.html` `<script>`, above `function render(time)`, add:

```js
function drawVideoArtifacts(width, height, time) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";

  for (let i = 0; i < 70; i += 1) {
    const x = ((i * 47 + Math.floor(time * 0.02)) % 1000) / 1000 * width;
    const y = ((i * 89 + Math.floor(time * 0.013)) % 1000) / 1000 * height;
    const alpha = 0.012 + ((i * 13) % 10) / 1000;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fillRect(x, y, 1.2, 1.2);
  }

  ctx.strokeStyle = "rgba(190, 218, 240, 0.055)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 9; i += 1) {
    const x = ((i * 131) % 1000) / 1000 * width;
    const y = ((i * 241 + time * 0.009) % 1000) / 1000 * height;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 18, y + 30, x - 28, y + 70, x + 8, y + 118);
    ctx.stroke();
  }

  const scanY = (time * 0.018) % height;
  ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
  ctx.fillRect(0, scanY, width, 1);
  ctx.restore();
}
```

- [ ] **Step 2: Add subtle frame jitter**

Update `render(time)` to:

```js
function render(time) {
  const { width, height } = frameSize();
  const jitter = reduceMotion ? 0 : Math.sin(time * 0.003) * 0.7;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(jitter, -jitter * 0.4);
  drawTrackHighlights(width, height, time);
  for (const train of TRAINS) {
    drawTrain(train, width, height, time);
  }
  drawRain(width, height, time);
  drawVideoArtifacts(width, height, time);
  ctx.restore();
  requestAnimationFrame(render);
}
```

- [ ] **Step 3: Run the static test**

Run:

```powershell
node tests\verify-static-page.mjs
```

Expected: PASS and output `static page contract ok`.

- [ ] **Step 4: Commit**

Run:

```bash
git add index.html
git commit -m "Add rainy night video artifacts"
```

Expected: commit succeeds.

## Task 6: Browser Verification And Polish

**Files:**
- Modify if needed: `index.html`
- Test: browser screenshot and console log check

- [ ] **Step 1: Open the page locally**

If opening the file directly is enough, use:

```text
C:\Users\yifei\Documents\New project 3\index.html
```

If browser tooling needs HTTP, start a simple local server:

```powershell
python -m http.server 4173
```

Expected: browser shows the full-screen rainy station scene with no visible text UI.

- [ ] **Step 2: Verify console errors**

Use browser tooling to read console logs.

Expected: no JavaScript errors and no missing `assets/station-bg.png` request.

- [ ] **Step 3: Watch for train state coverage**

Observe the page for at least 15 seconds.

Expected:

- At least two stopped trains are visible.
- At least one entering train decelerates.
- At least one leaving train accelerates.
- At least one passing train creates a fast blur/trail.
- Empty tracks remain visible.
- Rain, reflections, and video artifacts remain active.

- [ ] **Step 4: Check narrower viewport behavior**

Resize or emulate a narrow viewport.

Expected: the 16:9 composition stays centered/cropped, no text UI appears, and the Canvas still covers the visible frame.

- [ ] **Step 5: Run final static test**

Run:

```powershell
node tests\verify-static-page.mjs
```

Expected: PASS and output `static page contract ok`.

- [ ] **Step 6: Commit final polish**

Run:

```bash
git add index.html tests/verify-static-page.mjs
git commit -m "Polish Xuzhou East rain video scene"
```

Expected: commit succeeds if changes were made during browser polish. If no files changed, skip this commit.

## Self-Review

- Spec coverage: the plan covers local generated background asset, desktop 16:9 static page, Canvas overlay, train states, rain, reflections, video artifacts, reduced motion, and browser verification.
- Red-flag scan: no unfinished work markers or deferred implementation steps remain.
- Type consistency: `TRACKS`, `TRAINS`, `drawTrackHighlights`, `drawRain`, `drawTrain`, `drawVideoArtifacts`, and `render` names are introduced before use and remain consistent across tasks.
