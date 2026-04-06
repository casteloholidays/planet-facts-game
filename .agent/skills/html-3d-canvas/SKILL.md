---
title: HTML 3D Canvas
description: A skill for creating 3D canvas elements in HTML, CSS and Javascript.
---

# HTML 3D Canvas Skill

This skill provides guidelines and patterns for setting up and rendering 3D graphics in the browser using [Three.js](https://threejs.org/) within a Vanilla JavaScript Vite project.

## 1. Setup & Installation

To add Three.js to an existing Vite project, install it via npm:

```bash
npm install three
```

*(Note: Three.js is frequently updated, so ensure you lock the version if you want stable, long-term API consistency, as breaking changes may occasionally occur between revisions.)*

## 2. HTML Structure

To render a 3D scene, you need an HTML structure. Typically, this is either a `<canvas>` element or a container `<div>` into which the Three.js renderer will mount its own canvas.

**Example `index.html`:**
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>3D Canvas App</title>
    <link rel="stylesheet" href="./style.css">
  </head>
  <body>
    <!-- Canvas where Three.js will inject the WebGL context -->
    <canvas id="webgl-canvas"></canvas>
    
    <script type="module" src="./main.js"></script>
  </body>
</html>
```

## 3. CSS Styling

If the goal is to make the 3D scene cover the full viewport (like a background layer), use the following CSS.

**Example `style.css`:**
```css
body {
  margin: 0;
  padding: 0;
  overflow: hidden; /* Prevent scrollbars from appearing */
  background-color: #000;
}

#webgl-canvas {
  display: block;
  width: 100vw;
  height: 100vh;
  position: absolute;
  top: 0;
  left: 0;
  z-index: -1; /* Send it to the background */
}
```

## 4. Javascript Initialization (Three.js Boilerplate)

The three essential building blocks of any Three.js project are:
1. **Scene:** The 3D space where you place objects, lights, and cameras.
2. **Camera:** What the user sees (typically a `PerspectiveCamera`).
3. **Renderer:** The engine that draws the scene using WebGL.

**Example `main.js` setup:**
```javascript
import * as THREE from 'three';

// 1. Setup Scene
const scene = new THREE.Scene();

// 2. Setup Camera
// PerspectiveCamera(fov, aspect_ratio, near_clipping, far_clipping)
const camera = new THREE.PerspectiveCamera(
  75, 
  window.innerWidth / window.innerHeight, 
  0.1, 
  1000
);
camera.position.z = 5; // Move camera back so we can see the center (0,0,0)

// 3. Setup Renderer
const canvas = document.querySelector('#webgl-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  antialias: true, // Smoother edges
  alpha: true // Allow transparent background if needed
});
renderer.setPixelRatio(window.devicePixelRatio); // Looks sharper on high DPI/Retina displays
renderer.setSize(window.innerWidth, window.innerHeight);

// 4. Add an Object (Geometry + Material = Mesh)
const geometry = new THREE.TorusGeometry(10, 3, 16, 100);
// BasicMaterial doesn't require light. StandardMaterial does.
const material = new THREE.MeshBasicMaterial({ color: 0xFF6347, wireframe: true });
const torus = new THREE.Mesh(geometry, material);
scene.add(torus);

// 5. Animation Loop
function animate() {
  requestAnimationFrame(animate);

  // Rotate the object every frame
  torus.rotation.x += 0.01;
  torus.rotation.y += 0.005;
  torus.rotation.z += 0.01;

  // Re-render the scene
  renderer.render(scene, camera);
}

// Start the loop
animate();
```

## 5. Responsiveness (Handling Resize)

To prevent the 3D canvas from skewing or breaking when the browser viewport size changes, you must update the camera's aspect ratio and the renderer's size inside a resize event listener.

```javascript
window.addEventListener('resize', () => {
  // Update camera aspect ratio
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  // Update renderer size
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
});
```

## 6. OrbitControls (Interactive Camera)

If you want the user to be able to zoom, pan, and rotate around the 3D scene using your mouse/touch, you can import and add `OrbitControls`.

```javascript
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Initialize controls after setting up camera and renderer
const controls = new OrbitControls(camera, renderer.domElement);

// Enable damping (inertia) for a smoother feel
controls.enableDamping = true; 
controls.dampingFactor = 0.05;

// Inside your animate() function, make sure to call controls.update()
function animate() {
  requestAnimationFrame(animate);
  
  controls.update(); // Required if damping is enabled
  
  renderer.render(scene, camera);
}
```

## 7. Adding Lights

If you switch from `MeshBasicMaterial` to materials that react to light (e.g., `MeshStandardMaterial` or `MeshPhongMaterial`), you must add lights to the scene, otherwise your objects will be completely pitch black.

```javascript
// Point Light (emits light in all directions from a point)
const pointLight = new THREE.PointLight(0xffffff, 100);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

// Ambient Light (soft light uniformly illuminating all objects)
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); 
scene.add(ambientLight);
```