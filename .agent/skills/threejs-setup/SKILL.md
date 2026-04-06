---
name: threejs-setup
description: Standard Three.js setup with window resize handling and orbit controls.
---

# Three.js Standard Setup

This skill provides the boilerplate code for setting up a standard Three.js scene, camera, and renderer, along with handling window resize events and initializing `OrbitControls`.

## 1. Import Dependencies

Ensure you have Three.js installed (`npm install three`). Import Three.js and `OrbitControls`.

```javascript
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
```

## 2. Basic Setup (Scene, Camera, Renderer)

```javascript
// 1. Scene
const scene = new THREE.Scene();

// 2. Camera
const camera = new THREE.PerspectiveCamera(
  75, 
  window.innerWidth / window.innerHeight, 
  0.1, 
  1000
);
camera.position.z = 5;

// 3. Renderer
const canvas = document.querySelector('#webgl-canvas');
const renderer = new THREE.WebGLRenderer({ 
  canvas: canvas, 
  antialias: true 
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit pixel ratio for performance
```

## 3. Orbit Controls

`OrbitControls` allow the user to easily rotate, pan, and zoom the camera around a target.

```javascript
// Initialize Controls
const controls = new OrbitControls(camera, renderer.domElement);

// Optional: customize the controls
controls.enableDamping = true; // Provides a smoother, weightier feel
controls.dampingFactor = 0.05;
controls.enablePan = true;
controls.enableZoom = true;
// controls.autoRotate = true; // Uncomment to start auto-rotating the camera
```

## 4. Window Resize Handling

To keep the scene looking correct when the user resizes the browser window, you need to update the camera's aspect ratio and the renderer's size.

```javascript
window.addEventListener('resize', () => {
  // Update camera
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  // Update renderer
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
```

## 5. Animation Loop

The animation loop requests the browser to call a function repeatedly to update the screen. It is crucial to update the controls in the animation loop if `enableDamping` or `autoRotate` is set to true.

```javascript
function animate() {
  requestAnimationFrame(animate);

  // Update controls (required if controls.enableDamping or controls.autoRotate are set)
  controls.update();

  // Add any object animations here

  // Render the frame
  renderer.render(scene, camera);
}

// Start the loop
animate();
```
