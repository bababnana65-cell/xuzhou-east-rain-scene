# Xuzhou East Rain Video Scene Design

## Goal

Build a desktop-first dynamic webpage that looks like a realistic fixed aerial video shot of Xuzhou East Railway Station at night during heavy rain. The page should open directly into the scene and loop indefinitely, showing multiple rail lines with varied train states: stopped trains, trains entering the station, trains leaving, high-speed pass-through trains, and empty tracks.

The deliverable is a local static webpage, not a real video generation pipeline. It should simulate real video through a generated realistic background image plus live Canvas overlays for motion, rain, lighting, reflections, blur, sensor noise, and subtle camera artifacts.

## Audience And Use

The page is intended for desktop full-screen viewing in a browser. The visual priority is atmosphere and believability rather than controls or explanatory UI. A viewer should immediately read the scene as a rainy night rail-station aerial shot.

## Visual Direction

The scene uses a generated local bitmap background: Xuzhou East Railway Station, night, heavy rain, overhead view, many platforms and tracks visible, wet reflective surfaces, station lights, and distant city darkness. The image should be composed for a 16:9 frame and saved as a project asset.

The animation layer should add:

- Dense diagonal rain with near-field and far-field streaks.
- Wet rail and platform light reflections.
- Headlight blooms and taillight glows.
- Low-light camera grain, slight compression noise, and subtle lens rain smears.
- Minimal camera shake or micro-jitter to make the frame feel like video.
- Motion blur and light trails for fast trains.

The style should avoid interface labels, dashboards, decorative panels, marketing text, or visible instructions.

## Page Structure

Use a static file layout:

- `index.html`: full-screen page, CSS, and JavaScript animation.
- `assets/station-bg.png`: generated realistic background image.
- Optional `README.md`: short note on opening the page, only if needed.

The page should be usable by opening `index.html` directly. If browser restrictions require a local server for any asset loading behavior, keep the page server-friendly but do not require a build step.

## Animation Model

Use a single Canvas overlay above the background image. The Canvas should scale to the viewport while preserving the 16:9 composition.

Represent tracks as fixed path definitions aligned to the background composition. Each track can have one of these states:

- `stopped`: train remains in place with small light flicker and rain reflection.
- `entering`: train moves toward the station, decelerating as it approaches.
- `leaving`: train accelerates away from the station.
- `passing`: train crosses quickly with elongated blur and light trails.
- `empty`: only rail highlights and rain reflections appear.

The cycle should be deterministic enough to feel choreographed but varied enough to avoid an obvious synchronized loop. Use staggered train timelines, different speeds, and wrap-around timing.

## Responsiveness

Primary target is desktop landscape, especially 16:9. On narrower screens, keep the same cinematic frame and crop or scale gracefully rather than redesigning the composition. Mobile is secondary and does not need a separate interaction model.

## Accessibility And Controls

No visible controls are required. Respect `prefers-reduced-motion` by reducing train movement speed, rain density, camera jitter, and blur intensity while keeping a static atmospheric scene visible.

## Verification

Before delivery:

- Open the page in the browser and verify that the scene fills the viewport.
- Confirm the background image loads from `assets/station-bg.png`.
- Confirm multiple train states are visible within a short watch window.
- Confirm the animation loops without an obvious blank frame or reset.
- Check desktop and a narrower viewport for cropping and text-free composition.

## Out Of Scope

- Actual AI video generation.
- Real-time train data.
- Accurate railway signaling logic.
- User controls, dashboards, legends, or settings panels.
- Mobile-first redesign.
