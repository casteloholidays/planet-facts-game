import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import PLANET_DATA from './planetData.js';
import QUIZ_DATA from './quizData.js';
import './style.css';

// ═══════════════════════════════════════════════════════════
//  GAME STATE (from threejs-game-dev skill)
// ═══════════════════════════════════════════════════════════
const GameState = {
  EXPLORING: 'exploring',
  QUIZ: 'quiz',
};
let currentState = GameState.EXPLORING;

// Score tracking
let totalScore = 0;
let streak = 0;

// Per-planet quiz progress: { planetName: { bestScore, attempts } }
const planetProgress = {};
PLANET_DATA.forEach((p) => {
  planetProgress[p.name] = { bestScore: 0, attempts: 0, lastQuestions: [] };
});

// ═══════════════════════════════════════════════════════════
//  THREE.JS SETUP (from threejs-setup & html-3d-canvas skills)
// ═══════════════════════════════════════════════════════════

// ─── Scene ───────────────────────────────────────────────
const scene = new THREE.Scene();

// ─── Camera ──────────────────────────────────────────────
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  2000
);
camera.position.set(20, 35, 60);

// ─── Renderer ────────────────────────────────────────────
const canvas = document.querySelector('#webgl-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

// ─── Orbit Controls ─────────────────────────────────────
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = true;
controls.enableZoom = true;
controls.minDistance = 5;
controls.maxDistance = 200;

// ─── Window Resize ───────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// ═══════════════════════════════════════════════════════════
//  STARFIELD
// ═══════════════════════════════════════════════════════════
function createStarfield() {
  const starCount = 6000;
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 400 + Math.random() * 600;

    positions[i3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = r * Math.cos(phi);

    const warmth = Math.random();
    colors[i3] = 0.8 + warmth * 0.2;
    colors[i3 + 1] = 0.8 + warmth * 0.15;
    colors[i3 + 2] = 0.9 + warmth * 0.1;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.6,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
  });

  const stars = new THREE.Points(geometry, material);
  scene.add(stars);
  return stars;
}

const starfield = createStarfield();

// ═══════════════════════════════════════════════════════════
//  LIGHTING
// ═══════════════════════════════════════════════════════════
const sunLight = new THREE.PointLight(0xfff5e0, 800, 300, 1.2);
sunLight.position.set(0, 0, 0);
scene.add(sunLight);

const ambientLight = new THREE.AmbientLight(0x333355, 0.3);
scene.add(ambientLight);

// ═══════════════════════════════════════════════════════════
//  SUN
// ═══════════════════════════════════════════════════════════
const sunGeometry = new THREE.SphereGeometry(3, 64, 64);
const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffcc33 });
const sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
scene.add(sunMesh);

// Sun glow sprite
function createSunGlow() {
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 256;
  glowCanvas.height = 256;
  const ctx = glowCanvas.getContext('2d');
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(255, 220, 100, 1.0)');
  gradient.addColorStop(0.15, 'rgba(255, 200, 60, 0.6)');
  gradient.addColorStop(0.4, 'rgba(255, 160, 30, 0.2)');
  gradient.addColorStop(1, 'rgba(255, 100, 0, 0.0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(glowCanvas);
  const spriteMaterial = new THREE.SpriteMaterial({
    map: texture,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity: 0.8,
  });
  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(14, 14, 1);
  return sprite;
}

scene.add(createSunGlow());

// ═══════════════════════════════════════════════════════════
//  PLANETS
// ═══════════════════════════════════════════════════════════
const planets = [];
const labelsContainer = document.getElementById('labels-container');

// Planet colour map for the quiz badge
const PLANET_COLORS = {};

PLANET_DATA.forEach((data) => {
  // Track colour
  PLANET_COLORS[data.name] = `#${data.color.toString(16).padStart(6, '0')}`;

  // Orbit pivot group
  const orbitGroup = new THREE.Group();
  scene.add(orbitGroup);

  // Planet mesh
  const geometry = new THREE.SphereGeometry(data.radius, 48, 48);
  const material = new THREE.MeshStandardMaterial({
    color: data.color,
    emissive: data.emissive || 0x000000,
    emissiveIntensity: data.emissive ? 0.15 : 0,
    roughness: 0.7,
    metalness: 0.1,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.x = data.distance;
  mesh.rotation.z = data.tilt || 0;
  orbitGroup.add(mesh);

  // Rings
  let ringMesh = null;
  if (data.ringInner && data.ringOuter) {
    const ringGeometry = new THREE.RingGeometry(data.ringInner, data.ringOuter, 64);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: data.ringColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
      roughness: 0.8,
    });
    ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.position.x = data.distance;
    ringMesh.rotation.x = -Math.PI / 2 + (data.tilt || 0);
    orbitGroup.add(ringMesh);
  }

  // Orbit path line
  const orbitCurve = new THREE.BufferGeometry();
  const orbitPoints = [];
  const segments = 128;
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    orbitPoints.push(Math.cos(angle) * data.distance, 0, Math.sin(angle) * data.distance);
  }
  orbitCurve.setAttribute('position', new THREE.Float32BufferAttribute(orbitPoints, 3));
  const orbitLine = new THREE.Line(
    orbitCurve,
    new THREE.LineBasicMaterial({ color: 0x445577, transparent: true, opacity: 0.15 })
  );
  scene.add(orbitLine);

  // HTML Label
  const label = document.createElement('div');
  label.className = 'planet-label';
  label.id = `label-${data.name.toLowerCase()}`;
  label.innerHTML = `${data.name}<span class="label-badge"></span>`;
  label.addEventListener('click', () => startQuiz(data.name));
  labelsContainer.appendChild(label);

  // Random starting orbit angle
  const startAngle = Math.random() * Math.PI * 2;
  orbitGroup.rotation.y = startAngle;

  planets.push({ data, orbitGroup, mesh, ringMesh, label, angle: startAngle });
});

// ═══════════════════════════════════════════════════════════
//  RAYCASTER (click planets to start quiz)
// ═══════════════════════════════════════════════════════════
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

canvas.addEventListener('click', (event) => {
  if (currentState !== GameState.EXPLORING) return;

  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const meshes = planets.map((p) => p.mesh);
  const intersects = raycaster.intersectObjects(meshes);

  if (intersects.length > 0) {
    const hit = intersects[0].object;
    const planet = planets.find((p) => p.mesh === hit);
    if (planet) startQuiz(planet.data.name);
  }
});

// ═══════════════════════════════════════════════════════════
//  QUIZ SYSTEM (html-gui-overlay skill patterns)
// ═══════════════════════════════════════════════════════════

// DOM references
const quizOverlay = document.getElementById('quiz-overlay');
const quizPlanetBadge = document.getElementById('quiz-planet-badge');
const quizPlanetName = document.getElementById('quiz-planet-name');
const quizClose = document.getElementById('quiz-close');
const quizQuestionSection = document.getElementById('quiz-question-section');
const quizQuestionNumber = document.getElementById('quiz-question-number');
const quizQuestionText = document.getElementById('quiz-question-text');
const quizOptions = document.getElementById('quiz-options');
const quizFeedback = document.getElementById('quiz-feedback');
const feedbackIcon = document.getElementById('feedback-icon');
const feedbackText = document.getElementById('feedback-text');
const feedbackFact = document.getElementById('feedback-fact');
const feedbackNext = document.getElementById('feedback-next');
const quizResults = document.getElementById('quiz-results');
const resultsTitle = document.getElementById('results-title');
const resultsScore = document.getElementById('results-score');
const resultsBar = document.getElementById('results-bar');
const resultsMessage = document.getElementById('results-message');
const resultsRetry = document.getElementById('results-retry');
const resultsCloseBtn = document.getElementById('results-close');
const quizProgressBar = document.getElementById('quiz-progress-bar');
const scoreValueEl = document.getElementById('score-value');
const streakValueEl = document.getElementById('streak-value');

const QUESTIONS_PER_QUIZ = 4;

// Current quiz state
let quizState = {
  planetName: '',
  questions: [],
  currentIndex: 0,
  correctCount: 0,
};

/**
 * Select N random questions for a planet (avoids repeating recent questions)
 */
function selectQuestions(planetName, count) {
  const pool = QUIZ_DATA[planetName];
  if (!pool) return [];

  const recent = planetProgress[planetName].lastQuestions;
  // Prefer questions not recently asked
  const fresh = pool.filter((q) => !recent.includes(q.question));
  const source = fresh.length >= count ? fresh : pool;

  // Shuffle and pick
  const shuffled = [...source].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Start a quiz for the given planet
 */
function startQuiz(planetName) {
  const questions = selectQuestions(planetName, QUESTIONS_PER_QUIZ);
  if (questions.length === 0) return;

  quizState = {
    planetName,
    questions,
    currentIndex: 0,
    correctCount: 0,
  };

  // Show overlay
  currentState = GameState.QUIZ;
  controls.enabled = false; // Disable orbit controls during quiz

  // Set header
  quizPlanetBadge.style.background = PLANET_COLORS[planetName] || '#7b8cff';
  quizPlanetName.textContent = planetName;

  // Reset sections visibility
  quizQuestionSection.style.display = 'block';
  quizFeedback.classList.add('hidden');
  quizResults.classList.add('hidden');

  // Show overlay
  quizOverlay.classList.remove('hidden');

  showQuestion();
}

/**
 * Render the current question
 */
function showQuestion() {
  const q = quizState.questions[quizState.currentIndex];

  quizQuestionNumber.textContent = `Question ${quizState.currentIndex + 1} of ${quizState.questions.length}`;
  quizQuestionText.textContent = q.question;

  // Progress bar
  quizProgressBar.style.width = `${((quizState.currentIndex) / quizState.questions.length) * 100}%`;

  // Build option buttons
  quizOptions.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D'];

  q.options.forEach((optionText, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.id = `quiz-option-${idx}`;
    btn.innerHTML = `<span class="option-letter">${letters[idx]}</span>${optionText}`;
    btn.addEventListener('click', () => handleAnswer(idx));
    quizOptions.appendChild(btn);
  });

  // Ensure question section is visible, hide feedback
  quizQuestionSection.style.display = 'block';
  quizFeedback.classList.add('hidden');
}

/**
 * Handle answer selection
 */
function handleAnswer(selectedIndex) {
  const q = quizState.questions[quizState.currentIndex];
  const isCorrect = selectedIndex === q.correct;

  // Disable all buttons
  const buttons = quizOptions.querySelectorAll('.quiz-option');
  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === q.correct) {
      btn.classList.add('correct');
    } else if (idx === selectedIndex && !isCorrect) {
      btn.classList.add('wrong');
    }
  });

  // Update score
  if (isCorrect) {
    quizState.correctCount++;
    streak++;
    const points = 10 + streak * 2; // Bonus for streak
    totalScore += points;
  } else {
    streak = 0;
  }

  updateHUD();

  // Show feedback after a short delay
  setTimeout(() => {
    quizQuestionSection.style.display = 'none';
    quizFeedback.classList.remove('hidden');

    feedbackIcon.textContent = isCorrect ? '✅' : '❌';
    feedbackText.textContent = isCorrect ? 'Correct!' : 'Not quite!';
    feedbackText.style.color = isCorrect ? 'var(--color-correct)' : 'var(--color-wrong)';
    feedbackFact.textContent = q.fact;

    // Change button text on last question
    if (quizState.currentIndex >= quizState.questions.length - 1) {
      feedbackNext.textContent = 'See Results';
    } else {
      feedbackNext.textContent = 'Next Question';
    }
  }, 700);
}

/**
 * Advance to next question or show results
 */
feedbackNext.addEventListener('click', () => {
  quizState.currentIndex++;

  if (quizState.currentIndex >= quizState.questions.length) {
    showResults();
  } else {
    showQuestion();
  }
});

/**
 * Show quiz results screen
 */
function showResults() {
  quizQuestionSection.style.display = 'none';
  quizFeedback.classList.add('hidden');
  quizResults.classList.remove('hidden');

  const correct = quizState.correctCount;
  const total = quizState.questions.length;
  const pct = Math.round((correct / total) * 100);

  // Update progress tracking
  const progress = planetProgress[quizState.planetName];
  progress.attempts++;
  if (correct > progress.bestScore) {
    progress.bestScore = correct;
  }
  progress.lastQuestions = quizState.questions.map((q) => q.question);

  // Update label badge
  updateLabelBadges();

  // Progress bar animation
  quizProgressBar.style.width = '100%';

  // Results content
  resultsTitle.textContent =
    pct === 100 ? 'Perfect Score! 🌟' : pct >= 75 ? 'Great Job!' : pct >= 50 ? 'Good Effort!' : 'Keep Learning!';

  resultsScore.textContent = `${correct} out of ${total} correct`;

  // Animate progress bar
  setTimeout(() => {
    resultsBar.style.width = `${pct}%`;
  }, 100);

  resultsMessage.textContent =
    pct === 100
      ? `You\'re a ${quizState.planetName} expert! Try another planet!`
      : pct >= 75
        ? `Almost perfect! Can you get all ${total} right next time?`
        : pct >= 50
          ? `Not bad! Review the facts and try again.`
          : `No worries — every astronaut starts somewhere. Try again!`;
}

/**
 * Update label badges to show completion status
 */
function updateLabelBadges() {
  planets.forEach((planet) => {
    const progress = planetProgress[planet.data.name];
    const badge = planet.label.querySelector('.label-badge');
    if (progress.bestScore === QUESTIONS_PER_QUIZ) {
      badge.textContent = '⭐';
    } else if (progress.attempts > 0) {
      badge.textContent = '✓';
    } else {
      badge.textContent = '';
    }
  });
}

/**
 * Close quiz overlay
 */
function closeQuiz() {
  quizOverlay.classList.add('hidden');
  currentState = GameState.EXPLORING;
  controls.enabled = true;

  // Reset results bar for next open
  resultsBar.style.width = '0%';
}

quizClose.addEventListener('click', closeQuiz);
resultsCloseBtn.addEventListener('click', closeQuiz);
resultsRetry.addEventListener('click', () => {
  resultsBar.style.width = '0%';
  startQuiz(quizState.planetName);
});

// Close quiz on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && currentState === GameState.QUIZ) {
    closeQuiz();
  }
});

/**
 * Update score/streak HUD
 */
function updateHUD() {
  scoreValueEl.textContent = totalScore;
  streakValueEl.textContent = streak;

  // Pop animation on score change
  scoreValueEl.classList.remove('score-pop');
  void scoreValueEl.offsetWidth; // Trigger reflow to restart animation
  scoreValueEl.classList.add('score-pop');
}

// ═══════════════════════════════════════════════════════════
//  ANIMATION LOOP
// ═══════════════════════════════════════════════════════════
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  // Sun rotation
  sunMesh.rotation.y = elapsed * 0.1;

  // Animate planets (always runs — scene stays alive behind quiz overlay)
  planets.forEach((planet) => {
    planet.orbitGroup.rotation.y += planet.data.orbitSpeed;
    planet.mesh.rotation.y += planet.data.rotationSpeed;

    // Update HTML label positions (3D → 2D projection, from html-gui-overlay skill)
    const worldPos = new THREE.Vector3();
    planet.mesh.getWorldPosition(worldPos);

    const labelPos = worldPos.clone();
    labelPos.y += planet.data.radius + 0.6;

    const screenPos = labelPos.clone().project(camera);
    const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-screenPos.y * 0.5 + 0.5) * window.innerHeight;

    if (screenPos.z > 1) {
      planet.label.style.display = 'none';
    } else {
      planet.label.style.display = 'block';
      planet.label.style.left = `${x}px`;
      planet.label.style.top = `${y}px`;
    }
  });

  // Starfield slow rotation
  starfield.rotation.y = elapsed * 0.003;

  // Only update orbit controls when exploring
  if (currentState === GameState.EXPLORING) {
    controls.update();
  }

  renderer.render(scene, camera);
}

animate();
