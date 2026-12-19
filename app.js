// AirSlice — Static Gesture-Controlled Fruit Slicer
// Runs 100% client-side with MediaPipe HandLandmarker + HTML5 Canvas + Web Audio API.

const MEDIAPIPE_VERSION = "0.10.14";
const HAND_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// MediaPipe 21-landmark hand skeleton connections
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [9, 13], [13, 14], [14, 15], [15, 16],// Ring
  [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [0, 17],
];

const FRUIT_TYPES = [
  { id: "apple", name: "Apple", emoji: "🍎", juice: "#ef4444", ring: "#ef4444", radius: 34, points: 10 },
  { id: "banana", name: "Banana", emoji: "🍌", juice: "#facc15", ring: "#facc15", radius: 36, points: 10 },
  { id: "watermelon", name: "Watermelon", emoji: "🍉", juice: "#ff4769", ring: "#22c55e", radius: 40, points: 10 },
  { id: "orange", name: "Orange", emoji: "🍊", juice: "#ff9f1c", ring: "#ff8c1a", radius: 34, points: 10 },
  { id: "strawberry", name: "Strawberry", emoji: "🍓", juice: "#f43f5e", ring: "#f43f5e", radius: 32, points: 12 },
  { id: "grapes", name: "Grapes", emoji: "🍇", juice: "#a855f7", ring: "#a855f7", radius: 34, points: 12 },
  { id: "pineapple", name: "Pineapple", emoji: "🍍", juice: "#fbbf24", ring: "#eab308", radius: 38, points: 14 },
  { id: "mango", name: "Mango", emoji: "🥭", juice: "#fb923c", ring: "#f97316", radius: 35, points: 14 },
  { id: "kiwi", name: "Kiwi", emoji: "🥝", juice: "#8ee04e", ring: "#65a30d", radius: 32, points: 10 },
  { id: "peach", name: "Peach", emoji: "🍑", juice: "#fda4af", ring: "#fb7185", radius: 33, points: 12 },
  { id: "cherry", name: "Cherry", emoji: "🍒", juice: "#e11d48", ring: "#e11d48", radius: 32, points: 12 },
  { id: "pear", name: "Pear", emoji: "🍐", juice: "#a3e635", ring: "#84cc16", radius: 33, points: 10 },
];

const ALPHABET_ITEMS = [
  { letter: "A", word: "Apple", emoji: "🍎", color: "#ef4444" },
  { letter: "B", word: "Ball", emoji: "⚽", color: "#38bdf8" },
  { letter: "C", word: "Cat", emoji: "🐱", color: "#fb923c" },
  { letter: "D", word: "Dog", emoji: "🐶", color: "#d97706" },
  { letter: "E", word: "Elephant", emoji: "🐘", color: "#94a3b8" },
  { letter: "F", word: "Fish", emoji: "🐟", color: "#06b6d4" },
  { letter: "G", word: "Grapes", emoji: "🍇", color: "#a855f7" },
  { letter: "H", word: "House", emoji: "🏠", color: "#f97316" },
  { letter: "I", word: "Ice Cream", emoji: "🍦", color: "#f472b6" },
  { letter: "J", word: "Juice", emoji: "🧃", color: "#facc15" },
  { letter: "K", word: "Kite", emoji: "🪁", color: "#ef4444" },
  { letter: "L", word: "Lion", emoji: "🦁", color: "#f59e0b" },
  { letter: "M", word: "Monkey", emoji: "🐒", color: "#b45309" },
  { letter: "N", word: "Nest", emoji: "🪺", color: "#22c55e" },
  { letter: "O", word: "Orange", emoji: "🍊", color: "#ff8c1a" },
  { letter: "P", word: "Panda", emoji: "🐼", color: "#e2e8f0" },
  { letter: "Q", word: "Queen", emoji: "👑", color: "#ffd166" },
  { letter: "R", word: "Rainbow", emoji: "🌈", color: "#ec4899" },
  { letter: "S", word: "Sun", emoji: "☀️", color: "#facc15" },
  { letter: "T", word: "Tiger", emoji: "🐯", color: "#f97316" },
  { letter: "U", word: "Umbrella", emoji: "☂️", color: "#8b5cf6" },
  { letter: "V", word: "Violin", emoji: "🎻", color: "#d97706" },
  { letter: "W", word: "Watermelon", emoji: "🍉", color: "#22c55e" },
  { letter: "X", word: "Xmas Tree", emoji: "🎄", color: "#10b981" },
  { letter: "Y", word: "Yo-Yo", emoji: "🪀", color: "#14b8a6" },
  { letter: "Z", word: "Zebra", emoji: "🦓", color: "#cbd5e1" },
];

const STAR_FRUIT = {
  id: "star",
  name: "Star",
  emoji: "⭐",
  outer: "#ffd166",
  inner: "#fff3b0",
  seed: "#ff9f1c",
  juice: "#ffd166",
  ring: "#ffd166",
  radius: 32,
  points: 30,
  isBonus: true,
};

const STORAGE_KEY_ARCADE = "airslice_best_arcade_v1";
const STORAGE_KEY_ZEN = "airslice_best_zen_v1";
const STORAGE_KEY_KIDS = "airslice_best_kids_v1";
const ZEN_DURATION = 60;
const PALM_PAUSE_HOLD_MS = 950;
const SHOCKWAVE_COOLDOWN = 4.5;
const KIDS_CONFIG = {
  label: "Kids",
  gravity: 470,
  spawnBase: 1.55,
  spawnMin: 1.15,
  spawnRampSec: 60,
  doubleChanceBase: 0.35,
  doubleChanceRamp: 0.25,
  tripleChanceRamp: 0.15,
  starChance: 0.18,
  fruitScale: 1.35,
  scoreMult: 1,
};
const KIDS_CHEERS = ["YAY!", "AWESOME!", "SUPER!", "NICE!", "WOOHOO!", "STAR!"];
const CONFETTI_COLORS = ["#ffd166", "#ff4d8d", "#38f8d4", "#60a5fa", "#c084fc", "#4ade80"];
const DIFFICULTY_CONFIG = {
  easy: {
    label: "Easy",
    lives: 5,
    gravity: 640,
    spawnBase: 1.95,
    spawnMin: 1.25,
    spawnRampSec: 80,
    doubleChanceBase: 0.12,
    doubleChanceRamp: 0.28,
    tripleChanceRamp: 0,
    bombBase: 0.06,
    bombRamp: 0.06,
    starChance: 0.11,
    fruitScale: 1.15,
    scoreMult: 1,
  },
  medium: {
    label: "Medium",
    lives: 3,
    gravity: 820,
    spawnBase: 1.55,
    spawnMin: 0.78,
    spawnRampSec: 65,
    doubleChanceBase: 0.28,
    doubleChanceRamp: 0.42,
    tripleChanceRamp: 0.32,
    bombBase: 0.14,
    bombRamp: 0.12,
    starChance: 0.08,
    fruitScale: 1.0,
    scoreMult: 1,
  },
  hard: {
    label: "Hard",
    lives: 3,
    gravity: 1080,
    spawnBase: 1.12,
    spawnMin: 0.5,
    spawnRampSec: 50,
    doubleChanceBase: 0.5,
    doubleChanceRamp: 0.42,
    tripleChanceRamp: 0.55,
    bombBase: 0.22,
    bombRamp: 0.15,
    starChance: 0.07,
    fruitScale: 0.88,
    scoreMult: 1.5,
  },
};
const GESTURE_META = {
  POINT: { emoji: "☝️", label: "SLICE", color: "#38f8d4" },
  FIST: { emoji: "✊", label: "SLOW-MO", color: "#60a5fa" },
  PEACE: { emoji: "✌️", label: "SHOCKWAVE", color: "#ff4d8d" },
  PINCH: { emoji: "🤏", label: "MAGNET", color: "#c084fc" },
  PALM: { emoji: "🖐️", label: "HOLD PAUSE", color: "#ffd166" },
  NONE: { emoji: "✋", label: "READY", color: "#e2e8f0" },
};

// DOM refs
const video = document.getElementById("webcam");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hud = document.getElementById("hud");
const scoreVal = document.getElementById("scoreVal");
const bestVal = document.getElementById("bestVal");
const comboBadge = document.getElementById("comboBadge");
const comboText = document.getElementById("comboText");
const livesDisplay = document.getElementById("livesDisplay");
const timerDisplay = document.getElementById("timerDisplay");
const timerVal = document.getElementById("timerVal");
const freePlayBadge = document.getElementById("freePlayBadge");
const difficultyBadge = document.getElementById("difficultyBadge");

const toggleBgBtn = document.getElementById("toggleBgBtn");
const toggleSkeletonBtn = document.getElementById("toggleSkeletonBtn");
const toggleMuteBtn = document.getElementById("toggleMuteBtn");
const pauseBtn = document.getElementById("pauseBtn");
const bgIcon = document.getElementById("bgIcon");
const muteIcon = document.getElementById("muteIcon");
const pauseIcon = document.getElementById("pauseIcon");

const trackingChip = document.getElementById("trackingChip");
const trackingText = document.getElementById("trackingText");
const gestureDock = document.getElementById("gestureDock");
const gesturePills = Array.from(document.querySelectorAll(".gesture-pill"));
const shockwaveCooldownBar = document.getElementById("shockwaveCooldownBar");

const startOverlay = document.getElementById("startOverlay");
const loadingOverlay = document.getElementById("loadingOverlay");
const loadingTitle = document.getElementById("loadingTitle");
const loadingSub = document.getElementById("loadingSub");
const pauseOverlay = document.getElementById("pauseOverlay");
const gameOverOverlay = document.getElementById("gameOverOverlay");

const startHandBtn = document.getElementById("startHandBtn");
const startMouseBtn = document.getElementById("startMouseBtn");
const statusMsg = document.getElementById("statusMsg");
const modeButtons = Array.from(document.querySelectorAll(".mode-btn"));
const diffSwitch = document.getElementById("diffSwitch");
const diffButtons = Array.from(document.querySelectorAll(".diff-btn"));
const kidsPanel = document.getElementById("kidsPanel");
const kidsSubButtons = Array.from(document.querySelectorAll(".kids-sub-btn"));
const startBestArcade = document.getElementById("startBestArcade");
const startBestZen = document.getElementById("startBestZen");
const startBestKids = document.getElementById("startBestKids");

const resumeBtn = document.getElementById("resumeBtn");
const restartPauseBtn = document.getElementById("restartPauseBtn");
const menuPauseBtn = document.getElementById("menuPauseBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const menuOverBtn = document.getElementById("menuOverBtn");

const newBestTag = document.getElementById("newBestTag");
const gameOverTitle = document.getElementById("gameOverTitle");
const gameOverReason = document.getElementById("gameOverReason");
const finalScore = document.getElementById("finalScore");
const finalBest = document.getElementById("finalBest");
const finalSliced = document.getElementById("finalSliced");
const finalCombo = document.getElementById("finalCombo");

// Game state
let width = window.innerWidth;
let height = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

let phase = "menu"; // menu | loading | playing | paused | gameover
let mode = "arcade"; // arcade | zen | kids
let kidsSubMode = "mix"; // mix | fruits | abc
let nextLetterIdx = 0;
let difficultyLevel = "medium"; // easy | medium | hard
let inputMode = "mouse"; // hand | mouse
let showWebcamBg = true;
let showSkeleton = true;
let muted = false;

let score = 0;
let lives = DIFFICULTY_CONFIG.medium.lives;
let timeLeft = ZEN_DURATION;
let slicedCount = 0;
let maxCombo = 0;
let lastTickSecond = ZEN_DURATION;

let comboCount = 0;
let comboTimer = 0;
let screenShake = 0;
let flashAlpha = 0;
let flashColor = "#ffffff";

let spawnTimer = 0;
let elapsedPlayTime = 0;
let lastFrameTime = performance.now();

// Entities
let fruits = [];
let halves = [];
let particles = [];
let popups = [];
let bladeTrail = []; // mouse/touch trail: { x, y, life }
let shockwaves = []; // { x, y, r, maxR, life }
let ambientDots = [];

// Dual-hand tracking state (Left = cyan, Right = coral)
const HAND_THEMES = [
  { color: "#38f8d4", rgb: "56, 248, 212" },
  { color: "#ff4d8d", rgb: "255, 77, 141" },
];

function createHandSlot(index) {
  return {
    index,
    color: HAND_THEMES[index].color,
    rgb: HAND_THEMES[index].rgb,
    visible: false,
    landmarks: null,
    smoothedTip: null,
    prevTip: null,
    palmCenter: null,
    gesture: "NONE",
    gestureHistory: [],
    trail: [],
    handedness: "",
  };
}

let handLandmarker = null;
let mediaStream = null;
let lastVideoTime = -1;
let lastDetectTs = 0;
let trackingErrorShown = false;
let trackedHands = [createHandSlot(0), createHandSlot(1)];
let activeGesture = "NONE";
let palmPauseAnchor = null;
let slowMoActive = false;
let magnetActive = false;
let shockwaveCooldown = 0;
let mouseDown = false;
let mousePos = null;
let palmHoldStart = null;
let palmHoldProgress = 0;

// Audio synth
let audioCtx = null;
let lastWhooshTime = 0;

function ensureAudio() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) audioCtx = new AudioCtx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
}

function playSliceSound(combo = 1, isBonus = false) {
  if (muted || !audioCtx) return;
  const now = audioCtx.currentTime;
  const baseFreq = isBonus ? 660 : 340 + Math.min(combo, 8) * 55;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = isBonus ? "triangle" : "sine";
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.9, now + 0.11);

  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.17);

  // Subtle crisp noise slice
  const bufferSize = Math.floor(audioCtx.sampleRate * 0.06);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 1800;
  const nGain = audioCtx.createGain();
  nGain.gain.setValueAtTime(0.08, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(audioCtx.destination);
  noise.start(now);
}

function playWhooshSound() {
  if (muted || !audioCtx) return;
  const nowMs = performance.now();
  if (nowMs - lastWhooshTime < 220) return;
  lastWhooshTime = nowMs;

  const now = audioCtx.currentTime;
  const bufferSize = Math.floor(audioCtx.sampleRate * 0.1);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
  }
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(900, now);
  filter.frequency.exponentialRampToValueAtTime(2400, now + 0.09);
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.045, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  src.start(now);
}

function playMissSound() {
  if (muted || !audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(85, now + 0.22);
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.25);
}

function playBombSound() {
  if (muted || !audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.exponentialRampToValueAtTime(32, now + 0.55);
  gain.gain.setValueAtTime(0.28, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.6);
}

function playTickSound() {
  if (muted || !audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(880, now);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.09);
}

function playShockwaveSound() {
  if (muted || !audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(90, now + 0.38);
  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.44);
}

// Gentle Web Speech readout for Kids Mode A–Z tiles (e.g. "A for Apple!")
function speakKidsPhrase(text) {
  if (muted || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.98;
    utter.pitch = 1.12;
    utter.volume = 0.9;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors on unsupported browsers
  }
}

// Storage helpers (scoped per mode + difficulty)
function getActiveConfig() {
  return mode === "kids" ? KIDS_CONFIG : getDiffConfig();
}

function getDiffConfig() {
  return DIFFICULTY_CONFIG[difficultyLevel] || DIFFICULTY_CONFIG.medium;
}

function getStorageKey(m, diff = difficultyLevel) {
  if (m === "kids") return STORAGE_KEY_KIDS;
  if (diff === "medium") {
    return m === "zen" ? STORAGE_KEY_ZEN : STORAGE_KEY_ARCADE;
  }
  return `airslice_best_${m}_${diff}_v1`;
}

function getBest(m, diff = difficultyLevel) {
  return Number(localStorage.getItem(getStorageKey(m, diff)) || 0);
}

function setBest(m, value, diff = difficultyLevel) {
  localStorage.setItem(getStorageKey(m, diff), String(value));
}

function updateDifficultyBadge() {
  if (mode === "kids") {
    difficultyBadge.classList.add("hidden");
    return;
  }
  difficultyBadge.classList.remove("hidden");
  const cfg = getDiffConfig();
  difficultyBadge.textContent = cfg.label.toUpperCase();
  difficultyBadge.className = `diff-badge ${difficultyLevel}`;
}

function updateModeVisibility() {
  const isKids = mode === "kids";
  diffSwitch.classList.toggle("hidden", isKids);
  kidsPanel.classList.toggle("hidden", !isKids);
}

function refreshBestLabels() {
  startBestArcade.textContent = String(getBest("arcade", difficultyLevel));
  startBestZen.textContent = String(getBest("zen", difficultyLevel));
  startBestKids.textContent = String(getBest("kids"));
  bestVal.textContent = String(getBest(mode, difficultyLevel));
}

// Resize & ambient particles
function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function initAmbientDots() {
  ambientDots = [];
  const count = Math.min(45, Math.floor((width * height) / 28000));
  for (let i = 0; i < count; i++) {
    ambientDots.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + Math.random() * 2.2,
      vy: 10 + Math.random() * 18,
      alpha: 0.14 + Math.random() * 0.3,
      hue: Math.random() > 0.5 ? 168 : 330,
    });
  }
}

// Exact cover-transform mapping between video coords (mirrored) and canvas coords
function getVideoDrawRect() {
  const vw = video.videoWidth || 1280;
  const vh = video.videoHeight || 720;
  const scale = Math.max(width / vw, height / vh);
  const drawW = vw * scale;
  const drawH = vh * scale;
  const offsetX = (width - drawW) / 2;
  const offsetY = (height - drawH) / 2;
  return { drawW, drawH, offsetX, offsetY };
}

function landmarkToCanvas(lm) {
  const { drawW, drawH, offsetX, offsetY } = getVideoDrawRect();
  return {
    x: offsetX + (1 - lm.x) * drawW, // mirrored X
    y: offsetY + lm.y * drawH,
  };
}

// MediaPipe setup
async function initHandTracking() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error("Webcam API not available in this browser or context (use HTTPS or localhost).");
  }

  loadingTitle.textContent = "Requesting Camera Access";
  loadingSub.textContent = "Allow camera permissions to play with hand gestures. Video stays on your device.";

  mediaStream = await navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: "user",
      width: { ideal: 1280 },
      height: { ideal: 720 },
    },
    audio: false,
  });

  video.srcObject = mediaStream;
  await new Promise((resolve) => {
    video.onloadedmetadata = () => resolve();
  });
  await video.play();

  if (!handLandmarker) {
    loadingTitle.textContent = "Loading Hand Tracking Model";
    loadingSub.textContent = "First load downloads MediaPipe (~8 MB) and stays cached in your browser.";

    const visionModule = await import(
      `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/vision_bundle.mjs`
    );
    const { FilesetResolver, HandLandmarker } = visionModule;
    const vision = await FilesetResolver.forVisionTasks(
      `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`
    );

    try {
      handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: HAND_MODEL_URL,
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.45,
        minHandPresenceConfidence: 0.45,
        minTrackingConfidence: 0.4,
      });
    } catch {
      // Graceful CPU fallback for devices where WebGL delegate fails
      handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: HAND_MODEL_URL,
          delegate: "CPU",
        },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.45,
        minHandPresenceConfidence: 0.45,
        minTrackingConfidence: 0.4,
      });
    }
  }
}

function stopCamera() {
  if (mediaStream) {
    mediaStream.getTracks().forEach((t) => t.stop());
    mediaStream = null;
  }
  video.srcObject = null;
  trackedHands = [createHandSlot(0), createHandSlot(1)];
  activeGesture = "NONE";
  palmPauseAnchor = null;
  slowMoActive = false;
  magnetActive = false;
  trackingErrorShown = false;
}

// Classify hand gesture from MediaPipe's 21 normalized 3D landmarks
function classifyGesture(landmarks) {
  const wrist = landmarks[0];
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const palmSize = Math.max(0.05, dist(wrist, landmarks[9]));

  // Check if finger is clearly extended vs curled using wrist distance ratio
  const isExtended = (tip, pip) => dist(landmarks[tip], wrist) > dist(landmarks[pip], wrist) * 1.12;
  const isCurled = (tip, pip) => dist(landmarks[tip], wrist) < dist(landmarks[pip], wrist) * 1.05;

  const indexExt = isExtended(8, 6);
  const middleExt = isExtended(12, 10);
  const ringExt = isExtended(16, 14);
  const pinkyExt = isExtended(20, 18);

  const indexCurled = isCurled(8, 6);
  const middleCurled = isCurled(12, 10);
  const ringCurled = isCurled(16, 14);
  const pinkyCurled = isCurled(20, 18);

  const thumbOut = dist(landmarks[4], landmarks[17]) > dist(landmarks[3], landmarks[17]) * 1.08;
  const pinchDist = dist(landmarks[4], landmarks[8]) / palmSize;

  // 1. PINCH (thumb & index tips touching, at least one other finger relaxed/out so it isn't a fist)
  if (pinchDist < 0.34 && (middleExt || ringExt || pinkyExt)) {
    return "PINCH";
  }

  // 2. PEACE (index + middle up, ring + pinky down)
  if (indexExt && middleExt && ringCurled && pinkyCurled) {
    return "PEACE";
  }

  // 3. FIST (all 4 fingers curled)
  if (indexCurled && middleCurled && ringCurled && pinkyCurled) {
    return "FIST";
  }

  // 4. OPEN PALM (all 4 fingers + thumb open)
  if (indexExt && middleExt && ringExt && pinkyExt && thumbOut) {
    return "PALM";
  }

  // 5. POINT (index extended, default slicing pose)
  if (indexExt) {
    return "POINT";
  }

  return "POINT";
}

function getSmoothedGesture(history, rawGesture) {
  history.push(rawGesture);
  if (history.length > 5) history.shift();

  const counts = {};
  let best = rawGesture;
  let bestCount = 0;
  for (const g of history) {
    counts[g] = (counts[g] || 0) + 1;
    if (counts[g] > bestCount) {
      bestCount = counts[g];
      best = g;
    }
  }
  return best;
}

function updateGestureDock() {
  if (inputMode !== "hand") return;
  const visibleGestures = new Set(
    trackedHands.filter((h) => h.visible).map((h) => h.gesture)
  );
  for (const pill of gesturePills) {
    const g = pill.dataset.gesture;
    pill.classList.toggle("active", visibleGestures.has(g));
    if (g === "PEACE") {
      pill.classList.toggle("cooling", shockwaveCooldown > 0.05);
    }
  }
  const cdPct = Math.min(100, (shockwaveCooldown / SHOCKWAVE_COOLDOWN) * 100);
  shockwaveCooldownBar.style.width = `${cdPct}%`;
}

function triggerShockwave(cx, cy) {
  if (shockwaveCooldown > 0 || phase !== "playing") return;
  shockwaveCooldown = SHOCKWAVE_COOLDOWN;
  const maxR = Math.min(width, height) * 0.48;
  shockwaves.push({ x: cx, y: cy, r: 24, maxR, life: 1 });
  addBurst(cx, cy, "#ff4d8d", 26, 460);
  addPopup(cx, cy - 55, "✌️ SHOCKWAVE!", "#ff4d8d", 30);
  screenShake = Math.max(screenShake, 12);
  flashAlpha = Math.max(flashAlpha, 0.25);
  flashColor = "#ff4d8d";
  playShockwaveSound();
}

// Match detected MediaPipe hands to persistent Left/Right tracking slots so trails never swap
function assignHandsToSlots(detectedLandmarks, detectedHandedness) {
  const assignments = [];
  const usedSlots = new Set();
  const usedDet = new Set();

  // First pass: nearest-neighbor to previously visible slots
  const candidates = [];
  for (let d = 0; d < detectedLandmarks.length; d++) {
    const center = landmarkToCanvas(detectedLandmarks[d][9]);
    for (let s = 0; s < trackedHands.length; s++) {
      if (trackedHands[s].visible && trackedHands[s].palmCenter) {
        const dist = Math.hypot(
          center.x - trackedHands[s].palmCenter.x,
          center.y - trackedHands[s].palmCenter.y
        );
        candidates.push({ d, s, dist });
      }
    }
  }
  candidates.sort((a, b) => a.dist - b.dist);
  for (const c of candidates) {
    if (!usedDet.has(c.d) && !usedSlots.has(c.s)) {
      assignments.push({ slotIdx: c.s, detIdx: c.d });
      usedDet.add(c.d);
      usedSlots.add(c.s);
    }
  }

  // Second pass: assign remaining detections by handedness label or first free slot
  for (let d = 0; d < detectedLandmarks.length; d++) {
    if (usedDet.has(d)) continue;
    const hName = detectedHandedness?.[d]?.[0]?.categoryName || "";
    let preferred = hName === "Right" ? 1 : hName === "Left" ? 0 : -1;
    if (preferred === -1 || usedSlots.has(preferred)) {
      preferred = trackedHands.findIndex((_, idx) => !usedSlots.has(idx));
    }
    if (preferred >= 0) {
      assignments.push({ slotIdx: preferred, detIdx: d });
      usedDet.add(d);
      usedSlots.add(preferred);
    }
  }

  return assignments;
}

// Update dual-hand detection
function processHandFrame(nowMs) {
  if (inputMode !== "hand" || !handLandmarker || video.readyState < 2) return;
  if (video.currentTime === lastVideoTime) return;
  lastVideoTime = video.currentTime;

  // Enforce strictly monotonic integer timestamps required by MediaPipe VIDEO mode
  const detectTs = Math.max(lastDetectTs + 1, Math.round(performance.now()));
  lastDetectTs = detectTs;

  let results;
  try {
    results = handLandmarker.detectForVideo(video, detectTs);
  } catch (err) {
    if (!trackingErrorShown) {
      trackingErrorShown = true;
      console.error("MediaPipe detectForVideo error:", err);
      trackingChip.classList.remove("detected", "mouse");
      trackingText.textContent = "Tracking hiccup — retrying...";
    }
    return;
  }

  const detectedLandmarks = (results && results.landmarks) || [];
  const detectedHandedness = (results && results.handedness) || [];
  const assignments = assignHandsToSlots(detectedLandmarks, detectedHandedness);
  const updatedSlots = new Set();

  let anySlowMo = false;
  let anyMagnet = false;
  let steadyPalmHand = null;

  for (const { slotIdx, detIdx } of assignments) {
    const slot = trackedHands[slotIdx];
    const lm = detectedLandmarks[detIdx];
    updatedSlots.add(slotIdx);

    slot.landmarks = lm;
    slot.visible = true;
    slot.handedness = detectedHandedness?.[detIdx]?.[0]?.categoryName || (slotIdx === 0 ? "L" : "R");
    slot.gesture = getSmoothedGesture(slot.gestureHistory, classifyGesture(lm));

    const rawCenter = landmarkToCanvas(lm[9]);
    if (!slot.palmCenter) {
      slot.palmCenter = { x: rawCenter.x, y: rawCenter.y };
    } else {
      slot.palmCenter.x += (rawCenter.x - slot.palmCenter.x) * 0.45;
      slot.palmCenter.y += (rawCenter.y - slot.palmCenter.y) * 0.45;
    }

    // Use index tip (8) normally, pinch midpoint during PINCH
    const tipSource =
      slot.gesture === "PINCH"
        ? {
            x: (lm[4].x + lm[8].x) * 0.5,
            y: (lm[4].y + lm[8].y) * 0.5,
          }
        : lm[8];

    const rawTip = landmarkToCanvas(tipSource);
    if (!slot.smoothedTip) {
      slot.smoothedTip = { x: rawTip.x, y: rawTip.y };
      slot.prevTip = { x: rawTip.x, y: rawTip.y };
    } else {
      slot.prevTip = { x: slot.smoothedTip.x, y: slot.smoothedTip.y };
      const jump = Math.hypot(rawTip.x - slot.smoothedTip.x, rawTip.y - slot.smoothedTip.y);
      const alpha = Math.min(0.88, Math.max(0.42, jump / 50));
      slot.smoothedTip.x += (rawTip.x - slot.smoothedTip.x) * alpha;
      slot.smoothedTip.y += (rawTip.y - slot.smoothedTip.y) * alpha;
    }

    const moveDist = Math.hypot(
      slot.smoothedTip.x - slot.prevTip.x,
      slot.smoothedTip.y - slot.prevTip.y
    );

    if (phase === "playing") {
      if (slot.gesture === "FIST") anySlowMo = true;
      if (slot.gesture === "PINCH") anyMagnet = true;

      if (slot.gesture === "PEACE" && shockwaveCooldown <= 0) {
        triggerShockwave(slot.palmCenter.x, slot.palmCenter.y);
      }

      if (slot.gesture !== "FIST" && slot.gesture !== "PINCH") {
        slot.trail.push({ x: slot.smoothedTip.x, y: slot.smoothedTip.y, life: 1 });
        if (moveDist > 26) playWhooshSound();
      }

      if (slot.gesture === "PALM" && moveDist < 22 && !steadyPalmHand) {
        steadyPalmHand = slot;
      }
    } else if (phase === "paused") {
      if (slot.gesture === "PALM" && !steadyPalmHand) {
        steadyPalmHand = slot;
      }
    }
  }

  // Clear slots that disappeared this frame (keep fading trails alive)
  for (let s = 0; s < trackedHands.length; s++) {
    if (!updatedSlots.has(s)) {
      const slot = trackedHands[s];
      slot.visible = false;
      slot.landmarks = null;
      slot.prevTip = null;
      slot.smoothedTip = null;
      slot.palmCenter = null;
      slot.gesture = "NONE";
      slot.gestureHistory = [];
    }
  }

  slowMoActive = phase === "playing" && anySlowMo;
  magnetActive = phase === "playing" && anyMagnet;

  // Open palm hold pauses or resumes hands-free
  if (steadyPalmHand && (phase === "playing" || phase === "paused")) {
    palmPauseAnchor = steadyPalmHand.palmCenter || steadyPalmHand.smoothedTip;
    if (palmHoldStart === null) palmHoldStart = nowMs;
    palmHoldProgress = Math.min(1, (nowMs - palmHoldStart) / PALM_PAUSE_HOLD_MS);
    if (palmHoldProgress >= 1) {
      palmHoldStart = null;
      palmHoldProgress = 0;
      palmPauseAnchor = null;
      togglePause();
    }
  } else {
    palmHoldStart = null;
    palmHoldProgress = 0;
    palmPauseAnchor = null;
  }

  const visibleHands = trackedHands.filter((h) => h.visible);
  activeGesture = visibleHands.length > 0 ? visibleHands[0].gesture : "NONE";

  if (visibleHands.length > 0) {
    trackingChip.classList.add("detected");
    trackingChip.classList.remove("mouse");
    if (palmHoldProgress > 0.12) {
      trackingText.textContent =
        phase === "paused" ? "🖐️ Hold open palm to resume..." : "🖐️ Hold open palm to pause...";
    } else {
      const parts = visibleHands.map((h) => {
        const meta = GESTURE_META[h.gesture] || GESTURE_META.NONE;
        if (h.gesture === "PEACE" && shockwaveCooldown > 0.05) {
          return `✌️ ${shockwaveCooldown.toFixed(1)}s`;
        }
        return `${meta.emoji} ${meta.label}`;
      });
      const prefix = visibleHands.length === 2 ? "2 hands • " : "";
      trackingText.textContent = prefix + parts.join("  |  ");
    }
  } else {
    trackingChip.classList.remove("detected", "mouse");
    trackingText.textContent = "Show one or both hands to the camera";
  }

  updateGestureDock();
}

// Game lifecycle
function resetRoundState() {
  const cfg = getDiffConfig();
  score = 0;
  lives = cfg.lives;
  timeLeft = ZEN_DURATION;
  lastTickSecond = ZEN_DURATION;
  slicedCount = 0;
  maxCombo = 0;
  comboCount = 0;
  comboTimer = 0;
  spawnTimer = 0.5;
  elapsedPlayTime = 0;
  screenShake = 0;
  flashAlpha = 0;
  palmHoldStart = null;
  palmHoldProgress = 0;

  fruits = [];
  halves = [];
  particles = [];
  popups = [];
  bladeTrail = [];
  for (const h of trackedHands) h.trail = [];
  shockwaves = [];
  nextLetterIdx = 0;
  palmPauseAnchor = null;
  slowMoActive = false;
  magnetActive = false;
  shockwaveCooldown = 0;

  scoreVal.textContent = "0";
  bestVal.textContent = String(getBest(mode));
  comboBadge.classList.add("hidden");
  updateDifficultyBadge();
  renderLives();

  if (mode === "zen") {
    livesDisplay.classList.add("hidden");
    freePlayBadge.classList.add("hidden");
    timerDisplay.classList.remove("hidden");
    timerVal.textContent = String(ZEN_DURATION);
  } else if (mode === "kids") {
    livesDisplay.classList.add("hidden");
    timerDisplay.classList.add("hidden");
    freePlayBadge.classList.remove("hidden");
  } else {
    livesDisplay.classList.remove("hidden");
    timerDisplay.classList.add("hidden");
    freePlayBadge.classList.add("hidden");
  }
}

function renderLives() {
  const maxLives = getDiffConfig().lives;
  livesDisplay.innerHTML = "";
  for (let i = 0; i < maxLives; i++) {
    const span = document.createElement("span");
    span.className = "life-dot" + (i >= lives ? " lost" : "");
    span.textContent = "❤️";
    livesDisplay.appendChild(span);
  }
}

function showHudForMode() {
  hud.classList.remove("hidden");
  trackingChip.classList.remove("hidden");
  if (inputMode === "mouse") {
    trackingChip.classList.add("mouse");
    trackingChip.classList.remove("detected");
    trackingText.textContent = "Drag or swipe with mouse / touch";
    toggleBgBtn.classList.add("hidden");
    toggleSkeletonBtn.classList.add("hidden");
    gestureDock.classList.add("hidden");
  } else {
    trackingChip.classList.remove("mouse");
    trackingText.textContent = "Show your hand to the camera";
    toggleBgBtn.classList.remove("hidden");
    toggleSkeletonBtn.classList.remove("hidden");
    gestureDock.classList.remove("hidden");
    updateGestureDock();
  }
}

async function startWithHand() {
  ensureAudio();
  statusMsg.textContent = "";
  startOverlay.classList.add("hidden");
  loadingOverlay.classList.remove("hidden");
  phase = "loading";

  try {
    await initHandTracking();
    inputMode = "hand";
    loadingOverlay.classList.add("hidden");
    resetRoundState();
    showHudForMode();
    phase = "playing";
  } catch (err) {
    console.error(err);
    stopCamera();
    loadingOverlay.classList.add("hidden");
    startOverlay.classList.remove("hidden");
    phase = "menu";
    statusMsg.textContent =
      (err && err.message ? err.message : "Could not start camera.") +
      " You can still play instantly with Mouse / Touch!";
  }
}

function startWithMouse() {
  ensureAudio();
  statusMsg.textContent = "";
  stopCamera();
  inputMode = "mouse";
  startOverlay.classList.add("hidden");
  resetRoundState();
  showHudForMode();
  phase = "playing";
}

function togglePause() {
  if (phase === "playing") {
    phase = "paused";
    pauseOverlay.classList.remove("hidden");
    pauseIcon.textContent = "▶";
  } else if (phase === "paused") {
    phase = "playing";
    pauseOverlay.classList.add("hidden");
    pauseIcon.textContent = "⏸";
    lastFrameTime = performance.now();
  }
}

function restartGame() {
  ensureAudio();
  pauseOverlay.classList.add("hidden");
  gameOverOverlay.classList.add("hidden");
  pauseIcon.textContent = "⏸";
  resetRoundState();
  showHudForMode();
  phase = "playing";
  lastFrameTime = performance.now();
}

function returnToMenu() {
  phase = "menu";
  hud.classList.add("hidden");
  trackingChip.classList.add("hidden");
  gestureDock.classList.add("hidden");
  pauseOverlay.classList.add("hidden");
  gameOverOverlay.classList.add("hidden");
  startOverlay.classList.remove("hidden");
  pauseIcon.textContent = "⏸";
  slowMoActive = false;
  magnetActive = false;
  refreshBestLabels();
}

function endGame(reasonTitle, reasonText) {
  phase = "gameover";
  const prevBest = getBest(mode);
  const isNewBest = score > prevBest;
  if (isNewBest) {
    setBest(mode, score);
  }
  const currentBest = Math.max(prevBest, score);
  bestVal.textContent = String(currentBest);
  refreshBestLabels();

  gameOverTitle.textContent = reasonTitle;
  gameOverReason.textContent = reasonText;
  finalScore.textContent = String(score);
  finalBest.textContent = String(currentBest);
  finalSliced.textContent = String(slicedCount);
  finalCombo.textContent = maxCombo > 0 ? `x${maxCombo}` : "—";
  newBestTag.classList.toggle("hidden", !isNewBest);
  gameOverOverlay.classList.remove("hidden");
}

// Spawning (scaled by selected mode/difficulty + elapsed time ramp)
function spawnWave() {
  const cfg = getActiveConfig();
  const ramp = Math.min(1, elapsedPlayTime / cfg.spawnRampSec);
  const count = Math.random() < cfg.doubleChanceBase + ramp * cfg.doubleChanceRamp ? 2 : 1;
  const extraTriple = Math.random() < ramp * cfg.tripleChanceRamp ? 1 : 0;
  const extraQuad =
    mode !== "kids" && difficultyLevel === "hard" && Math.random() < ramp * 0.25 ? 1 : 0;
  const total = count + extraTriple + extraQuad;

  for (let i = 0; i < total; i++) {
    const roll = Math.random();
    const bombChance = mode === "arcade" ? cfg.bombBase + ramp * cfg.bombRamp : 0;
    const starChance = cfg.starChance;

    let type;
    let isBomb = false;
    const spawnLetter =
      mode === "kids" &&
      (kidsSubMode === "abc" || (kidsSubMode === "mix" && Math.random() < 0.52));

    if (roll < bombChance) {
      isBomb = true;
      type = { id: "bomb", radius: 34, juice: "#ff4757" };
    } else if (spawnLetter) {
      const item = ALPHABET_ITEMS[nextLetterIdx % ALPHABET_ITEMS.length];
      nextLetterIdx = (nextLetterIdx + 1) % ALPHABET_ITEMS.length;
      type = {
        id: `alpha_${item.letter}`,
        isAlpha: true,
        letter: item.letter,
        word: item.word,
        emoji: item.emoji,
        ring: item.color,
        juice: item.color,
        radius: 38,
        points: 15,
      };
    } else if (roll < bombChance + starChance) {
      type = STAR_FRUIT;
    } else {
      type = FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
    }

    const margin = Math.max(70, width * 0.12);
    const x = margin + Math.random() * Math.max(100, width - margin * 2);
    const y = height + type.radius + 20 + i * 35;

    // Aim gently toward center so objects stay playable
    const centerBias = (width / 2 - x) * (0.35 + Math.random() * 0.35);
    const vx = centerBias + (Math.random() - 0.5) * 90;

    // Launch high enough to peak in upper 25–48% of viewport
    const gravity = cfg.gravity;
    const targetPeakY = height * (0.18 + Math.random() * 0.26);
    const rise = Math.max(180, height - targetPeakY);
    const vy = -Math.sqrt(2 * gravity * rise);

    const mobileScale = width < 600 ? 0.88 : 1;
    fruits.push({
      x,
      y,
      vx,
      vy,
      gravity,
      rotation: Math.random() * Math.PI * 2,
      vRot:
        (Math.random() - 0.5) * (mode === "kids" ? 2.4 : difficultyLevel === "hard" ? 5.6 : 4.2),
      radius: type.radius * mobileScale * cfg.fruitScale,
      type,
      isBomb,
      sliced: false,
      enteredView: false,
    });
  }
}

// Geometry: segment vs circle intersection so fast swipes never tunnel through fruit
function segmentIntersectsCircle(x1, y1, x2, y2, cx, cy, r) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    return Math.hypot(cx - x1, cy - y1) <= r;
  }
  const t = Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / lenSq));
  const nearX = x1 + t * dx;
  const nearY = y1 + t * dy;
  return Math.hypot(cx - nearX, cy - nearY) <= r;
}

function addBurst(x, y, color, count = 18, speed = 340) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const mag = speed * (0.25 + Math.random() * 0.85);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * mag,
      vy: Math.sin(angle) * mag - 60,
      r: 3 + Math.random() * 5,
      color,
      life: 1,
      decay: 1.3 + Math.random() * 0.9,
    });
  }
}

function addPopup(x, y, text, color = "#ffffff", size = 26) {
  popups.push({
    x,
    y,
    text,
    color,
    size,
    life: 1,
    vy: -90,
  });
}

function sliceFruit(fruit, sliceAngle) {
  fruit.sliced = true;

  if (fruit.isBomb) {
    screenShake = 22;
    flashAlpha = 0.65;
    flashColor = "#ff4757";
    addBurst(fruit.x, fruit.y, "#ff4757", 36, 520);
    addBurst(fruit.x, fruit.y, "#ffd166", 22, 420);
    playBombSound();
    endGame("BOOM!", "You sliced a bomb. Watch out for the glowing fuse!");
    return;
  }

  slicedCount += 1;
  comboCount += 1;
  comboTimer = 0.85;
  if (comboCount > maxCombo) maxCombo = comboCount;

  const multiplier = comboCount >= 3 ? Math.min(4, Math.floor(comboCount / 2) + 1) : 1;
  const gained = Math.round(fruit.type.points * multiplier * getActiveConfig().scoreMult);
  score += gained;
  scoreVal.textContent = String(score);

  if (score > getBest(mode)) {
    bestVal.textContent = String(score);
    // Persist immediately in endless Kids Mode so kids never lose a high score
    if (mode === "kids") {
      setBest("kids", score);
      startBestKids.textContent = String(score);
    }
  }

  if (comboCount >= 2) {
    comboText.textContent = `x${multiplier} • ${comboCount} COMBO`;
    comboBadge.classList.remove("hidden");
  }

  playSliceSound(comboCount, Boolean(fruit.type.isBonus));
  if (mode === "kids") {
    for (let i = 0; i < 6; i++) {
      addBurst(
        fruit.x,
        fruit.y,
        CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        4,
        360
      );
    }
    if (fruit.type.isAlpha) {
      const msg = `${fruit.type.letter} for ${fruit.type.word}! ${fruit.type.emoji}`;
      addPopup(fruit.x, fruit.y - 16, msg, fruit.type.ring, 32);
      speakKidsPhrase(`${fruit.type.letter} for ${fruit.type.word}!`);
    } else {
      const cheer = KIDS_CHEERS[Math.floor(Math.random() * KIDS_CHEERS.length)];
      const nameTag = fruit.type.name ? `${fruit.type.name}! ` : "";
      addPopup(
        fruit.x,
        fruit.y - 12,
        fruit.type.isBonus ? `★ ${cheer} +${gained}` : `${nameTag}${cheer} +${gained}`,
        CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        fruit.type.isBonus ? 34 : 26
      );
      if (fruit.type.name && kidsSubMode === "fruits") {
        speakKidsPhrase(fruit.type.name);
      }
    }
  } else {
    addBurst(fruit.x, fruit.y, fruit.type.juice, fruit.type.isBonus ? 28 : 18);
    const label = fruit.type.isBonus ? `★ +${gained}` : `+${gained}`;
    addPopup(
      fruit.x,
      fruit.y - 10,
      label,
      fruit.type.isBonus ? "#ffd166" : "#ffffff",
      fruit.type.isBonus ? 32 : 24
    );
    if (comboCount >= 3) {
      addPopup(fruit.x, fruit.y - 42, `COMBO x${multiplier}!`, "#38f8d4", 22);
    }
  }

  // Flash + subtle shake
  screenShake = Math.max(screenShake, fruit.type.isBonus ? 8 : 4);
  flashAlpha = Math.max(flashAlpha, fruit.type.isBonus ? 0.22 : 0.08);
  flashColor = fruit.type.juice;

  // Spawn two spinning halves
  const perpX = -Math.sin(sliceAngle);
  const perpY = Math.cos(sliceAngle);
  for (const side of [-1, 1]) {
    halves.push({
      x: fruit.x + perpX * side * 8,
      y: fruit.y + perpY * side * 8,
      vx: fruit.vx + perpX * side * (135 + Math.random() * 60),
      vy: fruit.vy - 60 + Math.random() * 40,
      gravity: fruit.gravity * 1.05,
      rotation: fruit.rotation,
      spinAngle: 0,
      vRot: (side * 3.5) + (Math.random() - 0.5) * 2,
      sliceAngle,
      side,
      radius: fruit.radius,
      type: fruit.type,
      life: 1,
    });
  }
}

function checkSlices(x1, y1, x2, y2) {
  const segLen = Math.hypot(x2 - x1, y2 - y1);
  if (segLen < 1.5) return;
  const angle = Math.atan2(y2 - y1, x2 - x1);

  for (const fruit of fruits) {
    if (fruit.sliced) continue;
    const hitRadius =
      fruit.radius * (fruit.isBomb ? 0.85 : mode === "kids" ? 1.35 : 1.2); // extra forgiving in Kids Mode
    if (segmentIntersectsCircle(x1, y1, x2, y2, fruit.x, fruit.y, hitRadius)) {
      sliceFruit(fruit, angle);
      if (phase !== "playing") return;
    }
  }
}

// Simulation step
function update(dt) {
  // Real-time cooldown updates (unaffected by slow-mo)
  if (shockwaveCooldown > 0) {
    shockwaveCooldown = Math.max(0, shockwaveCooldown - dt);
    updateGestureDock();
  }

  // Update ambient floating dots
  for (const d of ambientDots) {
    d.y -= d.vy * dt;
    if (d.y < -10) {
      d.y = height + 10;
      d.x = Math.random() * width;
    }
  }

  // Decay visual juice
  screenShake = Math.max(0, screenShake - dt * 42);
  flashAlpha = Math.max(0, flashAlpha - dt * 1.9);

  // Decay blade trails (mouse + both hand blades)
  for (const pt of bladeTrail) {
    pt.life -= dt * 5.2;
  }
  bladeTrail = bladeTrail.filter((pt) => pt.life > 0);
  for (const h of trackedHands) {
    for (const pt of h.trail) {
      pt.life -= dt * 5.2;
    }
    h.trail = h.trail.filter((pt) => pt.life > 0);
  }

  // Expand shockwaves and auto-slice fruits (safely skipping bombs!)
  for (const sw of shockwaves) {
    sw.r += dt * Math.max(680, sw.maxR * 2.1);
    sw.life = Math.max(0, 1 - sw.r / sw.maxR);
    if (phase === "playing") {
      for (const f of fruits) {
        if (f.sliced || f.isBomb) continue;
        const dist = Math.hypot(f.x - sw.x, f.y - sw.y);
        if (Math.abs(dist - sw.r) < f.radius + 26) {
          sliceFruit(f, Math.atan2(f.y - sw.y, f.x - sw.x));
        }
      }
    }
  }
  shockwaves = shockwaves.filter((sw) => sw.life > 0);

  if (phase !== "playing") return;

  const worldDt = dt * (slowMoActive ? 0.36 : 1);
  elapsedPlayTime += worldDt;

  // Zen countdown
  if (mode === "zen") {
    timeLeft = Math.max(0, timeLeft - dt);
    const sec = Math.ceil(timeLeft);
    timerVal.textContent = String(sec);
    if (sec <= 5 && sec > 0 && sec !== lastTickSecond) {
      playTickSound();
      lastTickSecond = sec;
    }
    if (timeLeft <= 0) {
      endGame("Time's Up!", "Great Zen run! Can you beat your best?");
      return;
    }
  }

  // Combo decay
  if (comboTimer > 0) {
    comboTimer -= dt;
    if (comboTimer <= 0) {
      comboCount = 0;
      comboBadge.classList.add("hidden");
    }
  }

  // Wave spawning
  spawnTimer -= worldDt;
  if (spawnTimer <= 0) {
    spawnWave();
    const cfg = getActiveConfig();
    const ramp = Math.min(1, elapsedPlayTime / cfg.spawnRampSec);
    spawnTimer =
      Math.max(cfg.spawnMin, cfg.spawnBase - ramp * (cfg.spawnBase - cfg.spawnMin)) +
      Math.random() * 0.32;
  }

  // Check blade slice segments for BOTH hands independently
  if (inputMode === "hand") {
    for (const h of trackedHands) {
      if (
        h.visible &&
        h.prevTip &&
        h.smoothedTip &&
        h.gesture !== "FIST" &&
        h.gesture !== "PINCH"
      ) {
        checkSlices(h.prevTip.x, h.prevTip.y, h.smoothedTip.x, h.smoothedTip.y);
        h.prevTip = { x: h.smoothedTip.x, y: h.smoothedTip.y };
        if (phase !== "playing") return;
      }
    }
  }

  // Move fruits (and pull toward any pinching hand during PINCH magnet gesture)
  const magnetHands = trackedHands.filter(
    (h) => h.visible && h.gesture === "PINCH" && h.smoothedTip
  );
  for (const f of fruits) {
    if (!f.isBomb && magnetHands.length > 0) {
      for (const mh of magnetHands) {
        const dx = mh.smoothedTip.x - f.x;
        const dy = mh.smoothedTip.y - f.y;
        const d = Math.hypot(dx, dy);
        if (d > 25 && d < Math.min(width, height) * 0.65) {
          const pull = 1200 * worldDt;
          f.vx += (dx / d) * pull;
          f.vy += (dy / d) * pull - f.gravity * 0.65 * worldDt;
        }
      }
    }

    f.x += f.vx * worldDt;
    f.y += f.vy * worldDt;
    f.vy += f.gravity * worldDt;
    f.rotation += f.vRot * worldDt;
    if (f.y < height - f.radius) f.enteredView = true;

    if (!f.sliced && f.enteredView && f.y > height + f.radius + 30 && f.vy > 0) {
      f.sliced = true;
      if (mode === "arcade" && !f.isBomb) {
        lives -= 1;
        renderLives();
        playMissSound();
        addPopup(Math.max(50, Math.min(width - 50, f.x)), height - 48, "MISS!", "#ff4757", 24);
        screenShake = Math.max(screenShake, 8);
        if (lives <= 0) {
          endGame("Out of Lives", `All ${getDiffConfig().lives} lives used up on ${getDiffConfig().label} mode.`);
          return;
        }
      }
    }
  }
  fruits = fruits.filter((f) => !f.sliced);

  // Move halves
  for (const h of halves) {
    h.x += h.vx * worldDt;
    h.y += h.vy * worldDt;
    h.vy += h.gravity * worldDt;
    h.spinAngle += h.vRot * worldDt;
    h.life -= worldDt * 0.75;
  }
  halves = halves.filter((h) => h.life > 0 && h.y < height + 160);

  // Particles
  for (const p of particles) {
    p.x += p.vx * worldDt;
    p.y += p.vy * worldDt;
    p.vy += 680 * worldDt;
    p.life -= p.decay * dt;
  }
  particles = particles.filter((p) => p.life > 0);

  // Popups
  for (const pop of popups) {
    pop.y += pop.vy * dt;
    pop.vy *= 0.94;
    pop.life -= dt * 1.1;
  }
  popups = popups.filter((pop) => pop.life > 0);
}

// Drawing helpers
function drawBackground() {
  if (inputMode === "hand" && showWebcamBg && video.readyState >= 2) {
    const { drawW, drawH, offsetX, offsetY } = getVideoDrawRect();
    ctx.save();
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, width - (offsetX + drawW), offsetY, drawW, drawH);
    ctx.restore();

    // Subtle dark scrim so neon fruits and blade pop cleanly
    ctx.fillStyle = "rgba(6, 10, 22, 0.42)";
    ctx.fillRect(0, 0, width, height);
  } else {
    const grad = ctx.createRadialGradient(
      width * 0.25,
      height * 0.2,
      40,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.85
    );
    grad.addColorStop(0, "#17254a");
    grad.addColorStop(0.55, "#0a0f1f");
    grad.addColorStop(1, "#05070e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (const d of ambientDots) {
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${d.hue}, 90%, 70%, ${d.alpha})`;
      ctx.fill();
    }
  }
}

function drawHandSkeleton() {
  if (inputMode !== "hand") return;

  for (const h of trackedHands) {
    if (!h.visible || !h.landmarks) continue;

    const meta = GESTURE_META[h.gesture] || GESTURE_META.NONE;
    const boneColor = h.gesture === "POINT" ? h.color : meta.color;

    if (showSkeleton) {
      ctx.save();
      ctx.lineWidth = 3;
      ctx.strokeStyle = boneColor;
      ctx.globalAlpha = 0.78;
      ctx.lineCap = "round";

      for (const [a, b] of HAND_CONNECTIONS) {
        const pa = landmarkToCanvas(h.landmarks[a]);
        const pb = landmarkToCanvas(h.landmarks[b]);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      for (let i = 0; i < h.landmarks.length; i++) {
        const p = landmarkToCanvas(h.landmarks[i]);
        ctx.beginPath();
        ctx.arc(p.x, p.y, i === 8 ? 9 : 4, 0, Math.PI * 2);
        ctx.fillStyle = i === 8 ? boneColor : "rgba(255,255,255,0.9)";
        ctx.fill();
      }
      ctx.restore();
    }

    // Glowing active-point reticle
    if (h.smoothedTip) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(h.smoothedTip.x, h.smoothedTip.y, h.gesture === "PINCH" ? 20 : 12, 0, Math.PI * 2);
      ctx.strokeStyle = boneColor;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = boneColor;
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.restore();
    }

    // Compact floating live gesture tag above each hand
    if (h.palmCenter && h.gesture !== "NONE") {
      ctx.save();
      const label = `${meta.emoji} ${meta.label}`;
      ctx.font = `800 13px "Inter", system-ui, sans-serif`;
      const tw = ctx.measureText(label).width;
      const bx = h.palmCenter.x - tw / 2 - 10;
      const by = Math.max(76, h.palmCenter.y - 68);
      ctx.fillStyle = "rgba(8, 12, 24, 0.8)";
      ctx.strokeStyle = boneColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(bx, by, tw + 20, 24, 12);
      } else {
        ctx.rect(bx, by, tw + 20, 24);
      }
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, h.palmCenter.x, by + 12);
      ctx.restore();
    }
  }
}

function drawMagnetTethers() {
  const magnetHands = trackedHands.filter(
    (h) => h.visible && h.gesture === "PINCH" && h.smoothedTip
  );
  if (magnetHands.length === 0) return;
  ctx.save();
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = "rgba(192, 132, 252, 0.78)";
  for (const mh of magnetHands) {
    for (const f of fruits) {
      if (f.isBomb) continue;
      const d = Math.hypot(mh.smoothedTip.x - f.x, mh.smoothedTip.y - f.y);
      if (d < Math.min(width, height) * 0.65) {
        ctx.beginPath();
        ctx.moveTo(mh.smoothedTip.x, mh.smoothedTip.y);
        ctx.lineTo(f.x, f.y);
        ctx.stroke();
      }
    }
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawShockwaves() {
  ctx.save();
  for (const sw of shockwaves) {
    ctx.globalAlpha = Math.max(0, sw.life);
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    ctx.strokeStyle = "#ff4d8d";
    ctx.lineWidth = 10 * sw.life + 2;
    ctx.shadowColor = "#ff4d8d";
    ctx.shadowBlur = 24;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFruitBody(type, r) {
  if (type.isBonus) {
    // Glowing 5-point starfruit bonus
    ctx.save();
    ctx.shadowColor = "#ffd166";
    ctx.shadowBlur = 22;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 1.15 : r * 0.54;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = type.outer;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fff8dc";
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (type.isAlpha) {
    // Colorful A–Z bubble tile with big bold letter + tiny clue emoji
    ctx.save();
    ctx.shadowColor = type.ring;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    const bg = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    bg.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    bg.addColorStop(1, "rgba(226, 232, 240, 0.94)");
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = type.ring;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${Math.round(r * 1.05)}px "Inter", "Segoe UI", system-ui, sans-serif`;
    ctx.fillStyle = "#0f172a";
    ctx.fillText(type.letter, 0, -r * 0.12);

    ctx.font = `${Math.round(r * 0.58)}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
    ctx.fillText(type.emoji, 0, r * 0.52);
    ctx.restore();
    return;
  }

  // Vibrant recognizable fruit bubble with crisp native color emoji
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(15, 23, 42, 0.52)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = type.ring || type.juice;
  ctx.shadowColor = type.ring || type.juice;
  ctx.shadowBlur = 14;
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `${Math.round(r * 1.48)}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
  ctx.fillText(type.emoji, 0, r * 0.06);
  ctx.restore();
}

function drawBomb(r, nowSec) {
  ctx.save();
  const pulse = 1 + Math.sin(nowSec * 12) * 0.05;
  ctx.scale(pulse, pulse);

  ctx.shadowColor = "rgba(255, 71, 87, 0.7)";
  ctx.shadowBlur = 18;

  // Body
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 4, 0, 0, r);
  grad.addColorStop(0, "#4b5563");
  grad.addColorStop(0.65, "#111827");
  grad.addColorStop(1, "#030712");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#ff4757";
  ctx.stroke();

  // Warning X
  ctx.strokeStyle = "rgba(255, 71, 87, 0.9)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  const d = r * 0.34;
  ctx.beginPath();
  ctx.moveTo(-d, -d);
  ctx.lineTo(d, d);
  ctx.moveTo(d, -d);
  ctx.lineTo(-d, d);
  ctx.stroke();

  // Fuse & spark
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#9ca3af";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.3, -r * 1.32, r * 0.48, -r * 1.15);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(r * 0.48, -r * 1.15, 5 + Math.sin(nowSec * 25) * 2, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd166";
  ctx.fill();

  ctx.restore();
}

function drawFruits(nowSec) {
  for (const f of fruits) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rotation);
    if (f.isBomb) {
      drawBomb(f.radius, nowSec);
    } else {
      drawFruitBody(f.type, f.radius);
    }
    ctx.restore();
  }
}

function drawHalves() {
  for (const h of halves) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, h.life);
    ctx.translate(h.x, h.y);
    ctx.rotate(h.sliceAngle + h.spinAngle);
    ctx.beginPath();
    if (h.side < 0) {
      ctx.rect(-h.radius * 1.4, -h.radius * 1.4, h.radius * 2.8, h.radius * 1.4);
    } else {
      ctx.rect(-h.radius * 1.4, 0, h.radius * 2.8, h.radius * 1.4);
    }
    ctx.clip();
    ctx.rotate(h.rotation - h.sliceAngle);
    drawFruitBody(h.type, h.radius);
    ctx.restore();
  }
}

function drawSingleTrail(trail, rgb) {
  if (trail.length < 2) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = 1; i < trail.length; i++) {
    const p0 = trail[i - 1];
    const p1 = trail[i];
    const life = Math.max(0, p1.life);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.strokeStyle = `rgba(${rgb}, ${life * 0.85})`;
    ctx.lineWidth = life * 16;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.strokeStyle = `rgba(255, 255, 255, ${life})`;
    ctx.lineWidth = life * 6;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBladeTrail() {
  drawSingleTrail(bladeTrail, "56, 248, 212");
  for (const h of trackedHands) {
    drawSingleTrail(h.trail, h.rgb);
  }
}

function drawPalmPauseRing() {
  if (palmHoldProgress <= 0.05 || !palmPauseAnchor) return;
  ctx.save();
  ctx.translate(palmPauseAnchor.x, palmPauseAnchor.y);
  ctx.beginPath();
  ctx.arc(0, 0, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * palmHoldProgress);
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
}

function drawParticles() {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * Math.max(0.3, p.life), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPopups() {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const pop of popups) {
    ctx.globalAlpha = Math.max(0, pop.life);
    ctx.font = `900 ${pop.size}px "Inter", system-ui, sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.restore();
}

function render(nowMs) {
  const nowSec = nowMs / 1000;
  ctx.save();

  if (screenShake > 0.2) {
    const sx = (Math.random() - 0.5) * screenShake;
    const sy = (Math.random() - 0.5) * screenShake;
    ctx.translate(sx, sy);
  }

  drawBackground();
  if (slowMoActive) {
    ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
    ctx.fillRect(0, 0, width, height);
  }
  drawMagnetTethers();
  drawShockwaves();
  drawHandSkeleton();
  drawHalves();
  drawFruits(nowSec);
  drawParticles();
  drawBladeTrail();
  drawPalmPauseRing();
  drawPopups();

  if (flashAlpha > 0.01) {
    ctx.fillStyle = flashColor;
    ctx.globalAlpha = flashAlpha;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}

// Main RAF loop (schedules next frame first so transient errors never freeze the game)
function loop(nowMs) {
  requestAnimationFrame(loop);
  try {
    const dt = Math.min(0.05, Math.max(0, (nowMs - lastFrameTime) / 1000));
    lastFrameTime = nowMs;

    if (inputMode === "hand") {
      processHandFrame(nowMs);
    }

    update(dt);
    render(nowMs);
  } catch (err) {
    console.error("Game loop error:", err);
  }
}

// Events
window.addEventListener("resize", () => {
  resizeCanvas();
  initAmbientDots();
});

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    modeButtons.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-checked", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-checked", "true");
    mode = btn.dataset.mode;
    updateModeVisibility();
    updateDifficultyBadge();
    refreshBestLabels();
  });
});

diffButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    diffButtons.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-checked", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-checked", "true");
    difficultyLevel = btn.dataset.difficulty;
    updateDifficultyBadge();
    refreshBestLabels();
  });
});

kidsSubButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    kidsSubButtons.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-checked", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-checked", "true");
    kidsSubMode = btn.dataset.kidssub;
  });
});

startHandBtn.addEventListener("click", startWithHand);
startMouseBtn.addEventListener("click", startWithMouse);
pauseBtn.addEventListener("click", togglePause);
resumeBtn.addEventListener("click", togglePause);
restartPauseBtn.addEventListener("click", restartGame);
menuPauseBtn.addEventListener("click", returnToMenu);
playAgainBtn.addEventListener("click", restartGame);
menuOverBtn.addEventListener("click", returnToMenu);

toggleBgBtn.addEventListener("click", () => {
  showWebcamBg = !showWebcamBg;
  toggleBgBtn.classList.toggle("active", showWebcamBg);
  bgIcon.textContent = showWebcamBg ? "📷" : "🌌";
});

toggleSkeletonBtn.addEventListener("click", () => {
  showSkeleton = !showSkeleton;
  toggleSkeletonBtn.classList.toggle("active", showSkeleton);
});

toggleMuteBtn.addEventListener("click", () => {
  muted = !muted;
  muteIcon.textContent = muted ? "🔇" : "🔊";
  toggleMuteBtn.classList.toggle("active", muted);
});

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if ((key === " " || key === "p") && (phase === "playing" || phase === "paused")) {
    e.preventDefault();
    togglePause();
  } else if (key === "m") {
    toggleMuteBtn.click();
  } else if (key === "b" && inputMode === "hand") {
    toggleBgBtn.click();
  } else if (key === "h" && inputMode === "hand") {
    toggleSkeletonBtn.click();
  }
});

// Mouse / touch fallback input
function handlePointerDown(clientX, clientY) {
  if (phase !== "playing" || inputMode !== "mouse") return;
  ensureAudio();
  mouseDown = true;
  mousePos = { x: clientX, y: clientY };
  bladeTrail.push({ x: clientX, y: clientY, life: 1 });
}

function handlePointerMove(clientX, clientY) {
  if (phase !== "playing" || inputMode !== "mouse") return;
  if (!mouseDown && !mousePos) {
    mousePos = { x: clientX, y: clientY };
    return;
  }
  if (!mouseDown) {
    mousePos = { x: clientX, y: clientY };
    return;
  }
  const prev = mousePos;
  mousePos = { x: clientX, y: clientY };
  bladeTrail.push({ x: clientX, y: clientY, life: 1 });
  const dist = Math.hypot(clientX - prev.x, clientY - prev.y);
  if (dist > 28) playWhooshSound();
  checkSlices(prev.x, prev.y, clientX, clientY);
}

function handlePointerUp() {
  mouseDown = false;
  mousePos = null;
}

canvas.addEventListener("mousedown", (e) => handlePointerDown(e.clientX, e.clientY));
window.addEventListener("mousemove", (e) => handlePointerMove(e.clientX, e.clientY));
window.addEventListener("mouseup", handlePointerUp);

canvas.addEventListener(
  "touchstart",
  (e) => {
    const t = e.touches[0];
    if (t) handlePointerDown(t.clientX, t.clientY);
  },
  { passive: true }
);
canvas.addEventListener(
  "touchmove",
  (e) => {
    const t = e.touches[0];
    if (t) handlePointerMove(t.clientX, t.clientY);
  },
  { passive: true }
);
canvas.addEventListener("touchend", handlePointerUp, { passive: true });

// Boot
resizeCanvas();
initAmbientDots();
refreshBestLabels();
toggleBgBtn.classList.add("active");
requestAnimationFrame(loop);
