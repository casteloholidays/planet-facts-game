---
name: threejs-game-dev
description: How to build games with Three.js, including game loops, ECS architecture, animations, input handling, and common best practices.
---

# Three.js Game Development

This skill covers the core patterns for building games with Three.js: a fixed-timestep game loop, Entity-Component-System (ECS) architecture, animation management, input handling, collision detection, and performance best practices.

## 1. Game Loop with Fixed Timestep

A fixed-timestep game loop separates **physics/logic updates** (which run at a constant rate) from **rendering** (which runs as fast as possible). This ensures deterministic game behaviour regardless of frame rate.

```javascript
import * as THREE from 'three';

const clock = new THREE.Clock();
const FIXED_DT = 1 / 60; // 60 updates per second
let accumulator = 0;

function gameLoop() {
  requestAnimationFrame(gameLoop);

  const delta = Math.min(clock.getDelta(), 0.1); // Clamp to prevent spiral of death
  accumulator += delta;

  // Fixed-rate updates (physics, game logic)
  while (accumulator >= FIXED_DT) {
    fixedUpdate(FIXED_DT);
    accumulator -= FIXED_DT;
  }

  // Variable-rate update (visuals, interpolation)
  const alpha = accumulator / FIXED_DT; // Interpolation factor (0–1)
  render(alpha);
}

function fixedUpdate(dt) {
  // Physics, AI, game logic
  // dt is always FIXED_DT (1/60)
}

function render(alpha) {
  // Interpolate visual positions for smooth rendering
  // alpha is how far between the last two fixedUpdates we are
  renderer.render(scene, camera);
}

gameLoop();
```

### Why Fixed Timestep?
- **Deterministic**: Game logic always runs at 60Hz, regardless of whether the monitor is 30fps or 144fps.
- **Stable physics**: Variable timesteps cause jitter in physics simulations.
- **Reproducible**: Useful for replays, multiplayer sync, and debugging.

## 2. Entity-Component-System (ECS)

ECS separates **data** (Components) from **behaviour** (Systems). Entities are just IDs that group components together. This keeps code modular, testable, and composable.

### 2.1 Simple ECS Implementation

```javascript
// ─── Entity Manager ──────────────────────────────────────
let nextEntityId = 0;

function createEntity() {
  return nextEntityId++;
}

// ─── Component Storage ───────────────────────────────────
// Each component type is a Map: entityId → componentData
const components = {
  transform: new Map(),
  velocity: new Map(),
  health: new Map(),
  mesh: new Map(),
  collider: new Map(),
  tag: new Map(),
};

// ─── Add / Get / Remove Components ───────────────────────
function addComponent(entityId, type, data) {
  components[type].set(entityId, data);
}

function getComponent(entityId, type) {
  return components[type].get(entityId);
}

function removeComponent(entityId, type) {
  components[type].delete(entityId);
}

function hasComponent(entityId, type) {
  return components[type].has(entityId);
}

// ─── Query: get all entities that have ALL given components ─
function query(...types) {
  const results = [];
  // Use the smallest component map as the base for iteration
  const smallest = types.reduce((a, b) =>
    components[a].size < components[b].size ? a : b
  );
  for (const entityId of components[smallest].keys()) {
    if (types.every((t) => components[t].has(entityId))) {
      results.push(entityId);
    }
  }
  return results;
}
```

### 2.2 Creating Game Entities

```javascript
// Create a player entity
const player = createEntity();
addComponent(player, 'transform', { x: 0, y: 1, z: 0 });
addComponent(player, 'velocity', { x: 0, y: 0, z: 0 });
addComponent(player, 'health', { current: 100, max: 100 });
addComponent(player, 'tag', { value: 'player' });

// Create and attach a Three.js mesh
const playerMesh = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.4, 1, 8, 16),
  new THREE.MeshStandardMaterial({ color: 0x44aaff })
);
scene.add(playerMesh);
addComponent(player, 'mesh', { ref: playerMesh });

// Create an enemy
const enemy = createEntity();
addComponent(enemy, 'transform', { x: 5, y: 1, z: -3 });
addComponent(enemy, 'velocity', { x: 0, y: 0, z: 0 });
addComponent(enemy, 'health', { current: 50, max: 50 });
addComponent(enemy, 'collider', { radius: 0.5 });
addComponent(enemy, 'tag', { value: 'enemy' });
```

### 2.3 Systems

Systems are functions that operate on entities matching a specific component query.

```javascript
// ─── Movement System ─────────────────────────────────────
function movementSystem(dt) {
  for (const id of query('transform', 'velocity')) {
    const t = getComponent(id, 'transform');
    const v = getComponent(id, 'velocity');
    t.x += v.x * dt;
    t.y += v.y * dt;
    t.z += v.z * dt;
  }
}

// ─── Render Sync System ──────────────────────────────────
// Syncs ECS transform data → Three.js mesh positions
function renderSyncSystem() {
  for (const id of query('transform', 'mesh')) {
    const t = getComponent(id, 'transform');
    const m = getComponent(id, 'mesh');
    m.ref.position.set(t.x, t.y, t.z);
  }
}

// ─── Collision System (Sphere-based) ─────────────────────
function collisionSystem() {
  const collidables = query('transform', 'collider');
  for (let i = 0; i < collidables.length; i++) {
    for (let j = i + 1; j < collidables.length; j++) {
      const a = collidables[i];
      const b = collidables[j];
      const tA = getComponent(a, 'transform');
      const tB = getComponent(b, 'transform');
      const cA = getComponent(a, 'collider');
      const cB = getComponent(b, 'collider');

      const dx = tA.x - tB.x;
      const dy = tA.y - tB.y;
      const dz = tA.z - tB.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      const minDist = cA.radius + cB.radius;

      if (distSq < minDist * minDist) {
        onCollision(a, b);
      }
    }
  }
}

function onCollision(entityA, entityB) {
  // Handle collision response
  console.log(`Collision between ${entityA} and ${entityB}`);
}
```

### 2.4 Wiring Systems into the Game Loop

```javascript
function fixedUpdate(dt) {
  inputSystem(dt);
  movementSystem(dt);
  collisionSystem();
}

function render(alpha) {
  renderSyncSystem();
  renderer.render(scene, camera);
}
```

## 3. Input Handling

### 3.1 Keyboard Input (Polling-Based)

For games, polling-based input is better than event-based because you check state each frame rather than reacting to individual key events.

```javascript
const keys = {};

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// System that reads key state each frame
function inputSystem(dt) {
  const playerVel = getComponent(player, 'velocity');
  const speed = 5;

  playerVel.x = 0;
  playerVel.z = 0;

  if (keys['KeyW'] || keys['ArrowUp'])    playerVel.z = -speed;
  if (keys['KeyS'] || keys['ArrowDown'])   playerVel.z =  speed;
  if (keys['KeyA'] || keys['ArrowLeft'])   playerVel.x = -speed;
  if (keys['KeyD'] || keys['ArrowRight'])  playerVel.x =  speed;

  // Normalize diagonal movement
  const len = Math.sqrt(playerVel.x ** 2 + playerVel.z ** 2);
  if (len > 0) {
    playerVel.x = (playerVel.x / len) * speed;
    playerVel.z = (playerVel.z / len) * speed;
  }
}
```

### 3.2 Mouse Input

```javascript
const mouse = { x: 0, y: 0, down: false };

window.addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / window.innerWidth)  * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('mousedown', () => { mouse.down = true; });
window.addEventListener('mouseup',   () => { mouse.down = false; });
```

## 4. Animation Management

### 4.1 Using Three.js AnimationMixer (for GLTF models)

```javascript
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const mixers = []; // Track all active mixers

loader.load('/models/character.glb', (gltf) => {
  const model = gltf.scene;
  scene.add(model);

  const mixer = new THREE.AnimationMixer(model);
  mixers.push(mixer);

  // Play the first animation clip
  const idleAction = mixer.clipAction(gltf.animations[0]);
  idleAction.play();
});

// Update all mixers in the game loop
function fixedUpdate(dt) {
  for (const mixer of mixers) {
    mixer.update(dt);
  }
}
```

### 4.2 Animation State Machine

```javascript
class AnimationStateMachine {
  constructor(mixer, clips) {
    this.mixer = mixer;
    this.actions = {};
    this.current = null;

    for (const clip of clips) {
      this.actions[clip.name] = mixer.clipAction(clip);
    }
  }

  play(name, { fadeDuration = 0.3, loop = true } = {}) {
    if (this.current === name) return;

    const prevAction = this.actions[this.current];
    const nextAction = this.actions[name];

    if (!nextAction) {
      console.warn(`Animation "${name}" not found`);
      return;
    }

    nextAction.reset();
    nextAction.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce);
    nextAction.clampWhenFinished = !loop;

    if (prevAction) {
      nextAction.crossFadeFrom(prevAction, fadeDuration, true);
    }

    nextAction.play();
    this.current = name;
  }
}

// Usage:
// const animSM = new AnimationStateMachine(mixer, gltf.animations);
// animSM.play('idle');
// animSM.play('run');   // Crossfades from idle → run
// animSM.play('jump', { loop: false });
```

### 4.3 Simple Tween Utility

For procedural animations (moving objects, scaling, fading):

```javascript
const tweens = [];

function tween(obj, props, duration, easing = easeOutCubic) {
  const start = {};
  for (const key in props) {
    start[key] = obj[key];
  }
  const t = { obj, props, start, duration, elapsed: 0, easing };
  tweens.push(t);
  return t;
}

function updateTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const t = tweens[i];
    t.elapsed += dt;
    const progress = Math.min(t.elapsed / t.duration, 1);
    const easedProgress = t.easing(progress);

    for (const key in t.props) {
      t.obj[key] = t.start[key] + (t.props[key] - t.start[key]) * easedProgress;
    }

    if (progress >= 1) {
      tweens.splice(i, 1);
    }
  }
}

// Easing functions
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function easeInOutQuad(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

// Usage:
// tween(mesh.position, { y: 5 }, 0.8);
// tween(mesh.scale, { x: 2, y: 2, z: 2 }, 0.5);
```

## 5. Scene & State Management

### 5.1 Game States

```javascript
const GameState = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'gameOver',
};

let currentState = GameState.MENU;

function fixedUpdate(dt) {
  switch (currentState) {
    case GameState.PLAYING:
      inputSystem(dt);
      movementSystem(dt);
      collisionSystem();
      updateTweens(dt);
      break;
    case GameState.PAUSED:
      // No game logic — just render
      break;
    case GameState.MENU:
      // Menu animations only
      break;
  }
}
```

### 5.2 Object Pooling

Avoid creating and destroying Three.js objects at runtime. Pre-allocate a pool and reuse them.

```javascript
class ObjectPool {
  constructor(createFn, initialSize = 20) {
    this.createFn = createFn;
    this.pool = [];
    this.active = new Set();

    for (let i = 0; i < initialSize; i++) {
      const obj = createFn();
      obj.visible = false;
      this.pool.push(obj);
    }
  }

  acquire() {
    let obj = this.pool.find((o) => !this.active.has(o));
    if (!obj) {
      obj = this.createFn();
      this.pool.push(obj);
    }
    obj.visible = true;
    this.active.add(obj);
    return obj;
  }

  release(obj) {
    obj.visible = false;
    this.active.delete(obj);
  }
}

// Usage:
// const bulletPool = new ObjectPool(() => {
//   const mesh = new THREE.Mesh(bulletGeo, bulletMat);
//   scene.add(mesh);
//   return mesh;
// }, 50);
//
// const bullet = bulletPool.acquire();
// bullet.position.copy(gun.position);
// ...
// bulletPool.release(bullet); // Return to pool when off-screen
```

## 6. Collision Detection Patterns

### 6.1 Sphere vs Sphere

```javascript
function sphereCollision(posA, radiusA, posB, radiusB) {
  const dx = posA.x - posB.x;
  const dy = posA.y - posB.y;
  const dz = posA.z - posB.z;
  const distSq = dx * dx + dy * dy + dz * dz;
  const minDist = radiusA + radiusB;
  return distSq <= minDist * minDist;
}
```

### 6.2 AABB vs AABB

```javascript
function aabbCollision(a, b) {
  // a & b each have { min: {x,y,z}, max: {x,y,z} }
  return (
    a.min.x <= b.max.x && a.max.x >= b.min.x &&
    a.min.y <= b.max.y && a.max.y >= b.min.y &&
    a.min.z <= b.max.z && a.max.z >= b.min.z
  );
}
```

### 6.3 Raycasting for Ground/Wall Detection

```javascript
const downRay = new THREE.Raycaster();
const downDir = new THREE.Vector3(0, -1, 0);

function checkGround(position, groundMeshes) {
  downRay.set(position, downDir);
  const hits = downRay.intersectObjects(groundMeshes);
  if (hits.length > 0) {
    return hits[0].point.y; // Ground Y level
  }
  return null; // No ground below
}
```

## 7. Performance Best Practices

1. **Geometry reuse**: Create geometry once, share across meshes (`new THREE.Mesh(sharedGeo, uniqueMat)`).
2. **Object pooling**: Never `new THREE.Mesh()` during gameplay. Pre-allocate and reuse.
3. **Frustum culling**: Three.js does this automatically. Ensure `mesh.frustumCulled = true` (default).
4. **LOD (Level of Detail)**: Use `THREE.LOD` for objects that appear at varying distances.
5. **Instanced meshes**: Use `THREE.InstancedMesh` for rendering many copies of the same geometry (e.g., trees, bullets, particles).
6. **Dispose resources**: When removing objects permanently, call `geometry.dispose()` and `material.dispose()` to free GPU memory.
7. **Limit draw calls**: Merge static geometries with `THREE.BufferGeometryUtils.mergeGeometries()`.
8. **Minimize state changes**: Group objects by material to reduce GPU state switches.
9. **Use `setPixelRatio(Math.min(window.devicePixelRatio, 2))`** — rendering at 3x is rarely worth the cost.
10. **Profile with `renderer.info`**: Check `renderer.info.render.calls`, `.triangles`, `.textures` to find bottlenecks.
