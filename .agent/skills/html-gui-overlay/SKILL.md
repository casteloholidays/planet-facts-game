---
name: html-gui-overlay
description: How to build HTML/CSS GUI overlays on top of a Three.js or canvas-based 3D application.
---

# HTML GUI Overlay on Three.js / Canvas Apps

This skill covers patterns for layering HTML/CSS user interfaces on top of a Three.js (or any `<canvas>`) application. HTML overlays are ideal for menus, HUDs, dialogs, tooltips, and control panels because they are accessible, styleable, and performant — the browser composites them natively above the GPU-rendered canvas.

## 1. Layering Strategy

The fundamental approach is simple: the `<canvas>` is positioned to fill the viewport, and HTML elements are placed on top using CSS `position: fixed` or `position: absolute` with a higher `z-index`.

```
┌──────────────────────────────────┐
│  HTML GUI Layer (z-index: 10+)   │  ← Menus, HUDs, panels
│  ┌────────────────────────────┐  │
│  │  <canvas> (z-index: 0)    │  │  ← Three.js / WebGL
│  └────────────────────────────┘  │
└──────────────────────────────────┘
```

## 2. HTML Structure

Keep the canvas and all GUI layers as siblings inside `<body>`. This avoids nesting issues and makes z-ordering straightforward.

```html
<body>
  <!-- 3D Canvas (sits at the back) -->
  <canvas id="webgl-canvas"></canvas>

  <!-- HUD: always visible, non-interactive background info -->
  <div id="hud">
    <div id="hud-score">Score: 0</div>
    <div id="hud-health">♥♥♥</div>
  </div>

  <!-- Pause Menu: toggleable, blocks interaction with canvas -->
  <div id="pause-menu" class="overlay hidden">
    <div class="overlay-card">
      <h2>Paused</h2>
      <button id="btn-resume">Resume</button>
      <button id="btn-settings">Settings</button>
    </div>
  </div>

  <!-- Tooltip: follows the cursor or a 3D object -->
  <div id="tooltip" class="hidden"></div>

  <script type="module" src="/src/main.js"></script>
</body>
```

## 3. CSS Patterns

### 3.1 Canvas (Background Layer)

```css
body {
  margin: 0;
  overflow: hidden;
  background: #000;
}

#webgl-canvas {
  display: block;
  width: 100vw;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 0;
}
```

### 3.2 HUD (Always Visible, Non-Blocking)

A HUD should never capture mouse events that are meant for the canvas. Use `pointer-events: none` on the container so clicks pass through to the canvas, and selectively re-enable pointer events on interactive children.

```css
#hud {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 10;
  pointer-events: none; /* Clicks pass through to canvas */
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  font-family: 'Outfit', sans-serif;
  color: #fff;
}

/* Re-enable pointer-events on specific interactive children */
#hud button,
#hud a,
#hud input {
  pointer-events: auto;
}
```

### 3.3 Full-Screen Overlay (Menus, Dialogs)

A full-screen overlay blocks all interaction with the canvas while it is visible. Use a semi-transparent background to dim the scene.

```css
.overlay {
  position: fixed;
  inset: 0; /* top: 0; right: 0; bottom: 0; left: 0 */
  z-index: 50;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: opacity 0.3s ease;
}

.overlay.hidden {
  opacity: 0;
  pointer-events: none;
}

.overlay-card {
  background: rgba(20, 20, 50, 0.8);
  border: 1px solid rgba(120, 140, 255, 0.2);
  border-radius: 16px;
  padding: 32px 40px;
  text-align: center;
  min-width: 280px;
  box-shadow: 0 0 40px rgba(100, 120, 255, 0.15);
}
```

### 3.4 Glassmorphism Info Panels

```css
.glass-panel {
  position: fixed;
  z-index: 20;
  padding: 20px 24px;
  background: rgba(15, 15, 40, 0.65);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(120, 140, 255, 0.2);
  border-radius: 16px;
  box-shadow: 0 0 30px rgba(100, 120, 255, 0.15);
  color: #e0e0ff;
  font-family: 'Outfit', sans-serif;
}
```

### 3.5 Tooltip (Follows Cursor or a 3D Object)

```css
#tooltip {
  position: fixed;
  z-index: 30;
  pointer-events: none; /* Never blocks clicks */
  padding: 8px 14px;
  background: rgba(10, 10, 30, 0.85);
  border: 1px solid rgba(120, 140, 255, 0.25);
  border-radius: 8px;
  font-family: 'Outfit', sans-serif;
  font-size: 0.8rem;
  color: #c8d0ff;
  white-space: nowrap;
  transform: translate(12px, 12px); /* Offset from cursor */
  transition: opacity 0.15s ease;
}

#tooltip.hidden {
  opacity: 0;
}
```

## 4. JavaScript Patterns

### 4.1 Toggling Overlays

```javascript
const pauseMenu = document.getElementById('pause-menu');
const btnResume = document.getElementById('btn-resume');

function showPauseMenu() {
  pauseMenu.classList.remove('hidden');
  // Optionally pause the game loop / disable controls
}

function hidePauseMenu() {
  pauseMenu.classList.add('hidden');
  // Resume the game loop / re-enable controls
}

btnResume.addEventListener('click', hidePauseMenu);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    pauseMenu.classList.contains('hidden') ? showPauseMenu() : hidePauseMenu();
  }
});
```

### 4.2 Projecting 3D World Position → 2D Screen Position

This is essential for attaching labels or tooltips to 3D objects. Use Three.js's `Vector3.project()` method.

```javascript
import * as THREE from 'three';

const tooltip = document.getElementById('tooltip');

/**
 * Update a 2D HTML element's position to track a 3D object.
 * Call this every frame inside your animation loop.
 */
function updateElementPosition(element, object3D, camera, offsetY = 0) {
  const worldPos = new THREE.Vector3();
  object3D.getWorldPosition(worldPos);
  worldPos.y += offsetY;

  const screenPos = worldPos.clone().project(camera);

  // Check if behind camera
  if (screenPos.z > 1) {
    element.style.display = 'none';
    return;
  }

  const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;

  element.style.display = 'block';
  element.style.left = `${x}px`;
  element.style.top = `${y}px`;
}
```

### 4.3 Cursor-Following Tooltip with Raycasting

```javascript
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

window.addEventListener('mousemove', (event) => {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const intersects = raycaster.intersectObjects(interactableObjects);

  if (intersects.length > 0) {
    const hit = intersects[0].object;
    tooltip.textContent = hit.userData.label || 'Object';
    tooltip.classList.remove('hidden');
    tooltip.style.left = `${event.clientX}px`;
    tooltip.style.top = `${event.clientY}px`;
  } else {
    tooltip.classList.add('hidden');
  }
});
```

### 4.4 Updating HUD Values

```javascript
const scoreEl = document.getElementById('hud-score');
let score = 0;

function addScore(points) {
  score += points;
  scoreEl.textContent = `Score: ${score}`;
}
```

## 5. Pausing the Canvas When GUI is Active

When a full-screen overlay (like a pause menu or settings dialog) is visible, you typically want to:
1. Stop the animation loop (or skip game logic updates)
2. Disable `OrbitControls` or other input handlers

```javascript
let isPaused = false;

function animate() {
  requestAnimationFrame(animate);

  if (!isPaused) {
    // Game logic updates here
    controls.update();
  }

  // Always render so the scene is still visible behind the overlay
  renderer.render(scene, camera);
}

function showPauseMenu() {
  isPaused = true;
  controls.enabled = false;
  pauseMenu.classList.remove('hidden');
}

function hidePauseMenu() {
  isPaused = false;
  controls.enabled = true;
  pauseMenu.classList.add('hidden');
}
```

## 6. Best Practices

- **`pointer-events: none`** on non-interactive overlays. This is the single most important rule — without it, your HUD will silently eat all canvas clicks.
- **Use `position: fixed`** for GUI elements, not `absolute`, unless you specifically need scroll-relative positioning.
- **Use CSS transitions** for showing/hiding panels (`opacity` + `transform`) instead of toggling `display` for smoother UX.
- **Keep DOM updates minimal** — only update text/position of HTML elements when values actually change, not every frame.
- **Use `transform: translate(-50%, -50%)`** on labels/tooltips so their CSS `left`/`top` represents the center, not the top-left corner.
- **Avoid heavy DOM manipulation in the render loop.** Batch updates or use `requestAnimationFrame` aligned DOM writes.
