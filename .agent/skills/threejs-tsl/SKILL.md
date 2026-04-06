---
name: threejs-tsl
description: Introduction and usage of the Three.js Shading Language (TSL) for creating node-based materials.
---

# Three.js Shading Language (TSL)

This skill provides instructions on how to use the **Three.js Shading Language (TSL)**. TSL is a modern, JavaScript/TypeScript-based approach to writing shaders in Three.js, replacing traditional GLSL strings. 

TSL uses a Node-Based Material system, and is typically executed using the new `WebGPURenderer` (which has a built-in fallback to WebGL2). TSL is highly modular, type-safe, and allows for creating complex materials purely using JavaScript functions.

## 1. Setup with WebGPURenderer

To use TSL, you generally should use `WebGPURenderer` instead of `WebGLRenderer`, and node-based materials.

```javascript
import * as THREE from 'three';
// Import WebGPURenderer instead of WebGLRenderer
import WebGPURenderer from 'three/examples/jsm/renderers/webgpu/WebGPURenderer.js';

// Setup Renderer
const canvas = document.querySelector('#webgl-canvas');
const renderer = new WebGPURenderer({ antialias: true, canvas });
renderer.setSize(window.innerWidth, window.innerHeight);
```
*(Note: Ensure you include the correct path to `WebGPURenderer` depending on your bundler/Three.js version).*

## 2. Importing TSL Functions

TSL exports numerous functions that mirror GLSL built-ins (like `sin`, `cos`, `mix`), variables (`time`, `positionLocal`), and operations (like arithmetic or color handling). In recent Three.js versions, these are imported from `'three/tsl'` or `'three/nodes'`.

```javascript
import { 
    color, 
    positionLocal, 
    time, 
    sin, 
    mix, 
    uv,
    vec2,
    vec3,
    texture
} from 'three/tsl';
```

## 3. Creating Node Materials

Instead of using `ShaderMaterial` with GLSL strings, you use a Node Material, such as `MeshStandardNodeMaterial` or `MeshBasicNodeMaterial`. You then assign TSL node graphs to its properties (e.g., `.colorNode`, `.positionNode`).

```javascript
import { MeshStandardNodeMaterial } from 'three/examples/jsm/nodes/Nodes.js';
// Or in newer versions: import { MeshStandardNodeMaterial } from 'three/webgpu';

// Create the Material
const material = new MeshStandardNodeMaterial();
```

## 4. Example: Animating Color with Time

Here is how you manipulate a material's color dynamically using TSL variables like `time`.

```javascript
import { color, time, sin, mix } from 'three/tsl';
import { MeshStandardNodeMaterial } from 'three/examples/jsm/nodes/Nodes.js';

const material = new MeshStandardNodeMaterial();

// Create two colors
const colorA = color(0xff0000); // Red
const colorB = color(0x0000ff); // Blue

// Animate a value between -1 and 1 using time
const wave = sin(time);

// Normalize wave to 0 to 1
const normalizedWave = wave.add(1).div(2);

// Mix between Color A and Color B
material.colorNode = mix(colorA, colorB, normalizedWave);

// Apply to Mesh
const mesh = new THREE.Mesh(new THREE.BoxGeometry(), material);
scene.add(mesh);
```

## 5. Example: Vertex Displacement

TSL can completely replace vertex shaders by overriding the `positionNode`. 

```javascript
import { positionLocal, time, sin, vec3 } from 'three/tsl';

const material = new MeshStandardNodeMaterial();
material.wireframe = true;

// Displace the X-axis based on the Y-axis position and time
const displacement = sin(positionLocal.y.mul(5.0).add(time.mul(2.0))).mul(0.5);

// Modify the local vertex position
const newPosition = vec3(
    positionLocal.x.add(displacement),
    positionLocal.y,
    positionLocal.z
);

// Apply the modified position
material.positionNode = newPosition;

const geometry = new THREE.PlaneGeometry(5, 5, 32, 32);
const mesh = new THREE.Mesh(geometry, material);
```

## 6. Rendering

The animation loop is largely similar, but remember that when using `WebGPURenderer`, you must resolve updates asynchronously.

```javascript
async function animate() {
    requestAnimationFrame(animate);

    // Call any other updates (like OrbitControls)
    // controls.update();

    // Render using WebGPURenderer
    await renderer.renderAsync(scene, camera);
}
animate();
```

## Best Practices
- **Use `WebGPURenderer`**: It has a WebGL fallback but unlocks TSL's full potential and better performance.
- **Node Caching**: TSL caches nodes efficiently. You can reuse the same functions rather than allocating them repeatedly.
- **Node Materials**: Start with `MeshBasicNodeMaterial` for unlit shading, and `MeshStandardNodeMaterial` for PBR lighting setups customized via TSL.
