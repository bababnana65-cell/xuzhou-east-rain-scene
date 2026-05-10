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
assert(html.includes("const SCENE_ASPECT = 16 / 9"), "page should define a fixed 16:9 scene aspect");
assert(html.includes("function sceneFrame()"), "page should calculate a centered scene frame");
assert(html.includes("ctx.translate(frame.x, frame.y)"), "canvas overlay should use the same centered 16:9 frame as the background");
assert(html.includes("drawTrackHighlights(SCENE_WIDTH, SCENE_HEIGHT, time)"), "track geometry should render in fixed 16:9 scene coordinates");
assert(!/<h1|<h2|<p|button|nav/i.test(html), "page should not include visible explanatory UI");

console.log("static page contract ok");
