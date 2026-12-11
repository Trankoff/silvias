import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const DEG = Math.PI / 180;

const canvas = $('view');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
} catch (error) {
  $('error').hidden = false;
  $('error').textContent = 'Не удалось создать WebGL-контекст. Открой проект в браузере или в редакторе с HTML Preview.\n' + error.message;
  throw error;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7e9db8);
scene.fog = new THREE.Fog(0x7e9db8, 95, 360);
const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 600);

scene.add(new THREE.HemisphereLight(0xdce9f5, 0x343b43, 2.15));
const sun = new THREE.DirectionalLight(0xffe6c6, 2.0);
sun.position.set(-35, 55, 24);
scene.add(sun);

const asphalt = new THREE.Mesh(
  new THREE.PlaneGeometry(2000, 2000),
  new THREE.MeshStandardMaterial({ color: 0x45494d, roughness: 0.96, metalness: 0.02 })
);
asphalt.rotation.x = -Math.PI / 2;
asphalt.position.y = -0.18;
scene.add(asphalt);
const grid = new THREE.GridHelper(600, 60, 0x62676b, 0x555a5e);
grid.position.y = -0.165;
scene.add(grid);

const mats = {
  body: new THREE.MeshStandardMaterial({ color: 0x4e3d67, metalness: 0.62, roughness: 0.31 }),
  darkBody: new THREE.MeshStandardMaterial({ color: 0x302741, metalness: 0.45, roughness: 0.4 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x17232e, metalness: 0.28, roughness: 0.16, transparent: true, opacity: 0.9 }),
  black: new THREE.MeshStandardMaterial({ color: 0x0c0e12, roughness: 0.65 }),
  trim: new THREE.MeshStandardMaterial({ color: 0x252a31, metalness: 0.35, roughness: 0.48 }),
  silver: new THREE.MeshStandardMaterial({ color: 0x999fa5, metalness: 0.82, roughness: 0.25 }),
  tire: new THREE.MeshStandardMaterial({ color: 0x101215, roughness: 0.93 }),
  headOn: new THREE.MeshStandardMaterial({ color: 0xfff0c4, emissive: 0xffdb8a, emissiveIntensity: 1.8 }),
  headOff: new THREE.MeshStandardMaterial({ color: 0x686b6d, metalness: 0.25, roughness: 0.35 }),
  tailOn: new THREE.MeshStandardMaterial({ color: 0xff3329, emissive: 0x9b100c, emissiveIntensity: 1.3 }),
  tailOff: new THREE.MeshStandardMaterial({ color: 0x781b1a, emissive: 0x260504, emissiveIntensity: 0.3 }),
  amberOn: new THREE.MeshStandardMaterial({ color: 0xff9a22, emissive: 0xff7810, emissiveIntensity: 1.8 }),
  amberOff: new THREE.MeshStandardMaterial({ color: 0x68401c, emissive: 0x170b02, emissiveIntensity: 0.15 })
};

const carRoot = new THREE.Group();
scene.add(carRoot);
function box(parent, sx, sy, sz, x, y, z, material, rx = 0, ry = 0, rz = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);
  return mesh;
}
function cylinder(parent, radius, depth, x, y, z, material, segments = 20) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, segments), material);
  mesh.position.set(x, y, z);
  mesh.rotation.z = Math.PI / 2;
  parent.add(mesh);
  return mesh;
}

// Low coupe silhouette inspired by the uploaded Silvia reference.
box(carRoot, 1.84, 0.28, 4.12, 0, 0.30, 0, mats.black);
box(carRoot, 1.91, 0.51, 4.18, 0, 0.58, 0, mats.body);
box(carRoot, 1.88, 0.25, 2.50, 0, 0.84, 0.50, mats.body);
box(carRoot, 1.83, 0.22, 0.94, 0, 0.79, -1.45, mats.body);
box(carRoot, 1.83, 0.20, 1.08, 0, 0.77, 1.42, mats.body);
box(carRoot, 1.94, 0.25, 0.18, 0, 0.44, 2.10, mats.darkBody);
box(carRoot, 1.94, 0.25, 0.18, 0, 0.44, -2.10, mats.darkBody);
box(carRoot, 1.49, 0.13, 1.75, 0, 1.19, -0.02, mats.body);
box(carRoot, 1.44, 0.07, 1.55, 0, 1.28, -0.03, mats.darkBody);
box(carRoot, 1.38, 0.055, 0.78, 0, 1.04, 0.87, mats.glass, -22 * DEG);
box(carRoot, 1.38, 0.055, 0.73, 0, 1.04, -0.91, mats.glass, 22 * DEG);
box(carRoot, 0.045, 0.37, 1.56, -0.77, 1.12, -0.03, mats.glass);
box(carRoot, 0.045, 0.37, 1.56, 0.77, 1.12, -0.03, mats.glass);
box(carRoot, 0.20, 0.38, 0.48, -0.50, 0.89, -0.05, mats.black);
box(carRoot, 0.20, 0.38, 0.48, 0.50, 0.89, -0.05, mats.black);
box(carRoot, 1.28, 0.018, 0.60, 0, 0.97, 1.35, mats.darkBody);
box(carRoot, 0.10, 0.16, 1.48, -0.92, 0.49, 0.10, mats.darkBody);
box(carRoot, 0.10, 0.16, 1.48, 0.92, 0.49, 0.10, mats.darkBody);
box(carRoot, 0.23, 0.12, 0.22, -0.95, 1.10, 0.70, mats.black);
box(carRoot, 0.23, 0.12, 0.22, 0.95, 1.10, 0.70, mats.black);
box(carRoot, 0.035, 0.035, 0.18, -0.96, 0.84, -0.15, mats.silver);
box(carRoot, 0.035, 0.035, 0.18, 0.96, 0.84, -0.15, mats.silver);

const headMeshes = [];
const tailMeshes = [];
const leftIndicators = [];
const rightIndicators = [];
function lightMesh(x, y, z, sx, sy, sz, material, list) {
  const m = box(carRoot, sx, sy, sz, x, y, z, material);
  list.push(m);
  return m;
}
lightMesh(-0.61, 0.84, 2.075, 0.45, 0.17, 0.06, mats.headOff, headMeshes);
lightMesh(0.61, 0.84, 2.075, 0.45, 0.17, 0.06, mats.headOff, headMeshes);
lightMesh(-0.57, 0.72, -2.105, 0.48, 0.20, 0.06, mats.tailOff, tailMeshes);
lightMesh(0.57, 0.72, -2.105, 0.48, 0.20, 0.06, mats.tailOff, tailMeshes);
lightMesh(-0.87, 0.70, 2.045, 0.12, 0.13, 0.05, mats.amberOff, leftIndicators);
lightMesh(-0.87, 0.72, -2.105, 0.12, 0.18, 0.05, mats.amberOff, leftIndicators);
lightMesh(0.87, 0.70, 2.045, 0.12, 0.13, 0.05, mats.amberOff, rightIndicators);
lightMesh(0.87, 0.72, -2.105, 0.12, 0.18, 0.05, mats.amberOff, rightIndicators);
box(carRoot, 0.70, 0.13, 0.025, 0, 0.59, 2.22, mats.black);
box(carRoot, 0.60, 0.12, 0.025, 0, 0.59, -2.22, mats.black);
box(carRoot, 0.48, 0.10, 0.03, 0, 0.50, -2.23, mats.silver);
// Rear wing
box(carRoot, 0.07, 0.32, 0.07, -0.55, 1.18, -1.72, mats.black);
box(carRoot, 0.07, 0.32, 0.07, 0.55, 1.18, -1.72, mats.black);
box(carRoot, 1.90, 0.09, 0.34, 0, 1.36, -1.74, mats.darkBody);

// Interior elements remain visible in cockpit mode.
box(carRoot, 1.63, 0.18, 0.49, 0, 0.82, 0.60, mats.trim);
box(carRoot, 1.75, 0.12, 0.90, 0, 0.70, 1.42, mats.body);
box(carRoot, 0.07, 0.10, 0.36, -0.49, 0.90, 0.12, mats.black);
const steeringWheel = new THREE.Group();
steeringWheel.position.set(-0.48, 0.98, 0.27);
carRoot.add(steeringWheel);
const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 8, 24), mats.black);
steeringWheel.add(wheelRim);
const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.055, 12), mats.silver);
wheelHub.rotation.x = Math.PI / 2;
steeringWheel.add(wheelHub);

const wheelVisuals = [];
function makeWheel(x, z, isFront) {
  const pivot = new THREE.Group();
  pivot.position.set(x, 0.37, z);
  carRoot.add(pivot);
  const spin = new THREE.Group();
  pivot.add(spin);
  cylinder(spin, 0.365, 0.27, 0, 0, 0, mats.tire, 24);
  cylinder(spin, 0.225, 0.286, 0, 0, 0, mats.silver, 20);
  cylinder(spin, 0.105, 0.30, 0, 0, 0, mats.trim, 16);
  for (let i = 0; i < 5; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 0.19), mats.silver);
    spoke.position.set(0, 0, 0);
    spoke.rotation.x = i * Math.PI * 2 / 5;
    spin.add(spoke);
  }
  wheelVisuals.push({ pivot, spin, isFront });
}
makeWheel(-0.94, 1.27, true);
makeWheel(0.94, 1.27, true);
makeWheel(-0.94, -1.28, false);
makeWheel(0.94, -1.28, false);

const headSpots = [];
for (const x of [-0.56, 0.56]) {
  const spot = new THREE.SpotLight(0xffe8b3, 0, 48, 0.22, 0.55, 1.25);
  spot.position.set(x, 0.82, 2.08);
  spot.target.position.set(x, 0.45, 24);
  carRoot.add(spot, spot.target);
  headSpots.push(spot);
}

const car = {
  x: 0, z: 0, yaw: 0,
  vLong: 0, vLat: 0, yawRate: 0, steer: 0,
  rpm: 900, clutch: 0, wheelAngle: 0,
  indicatorTimer: 0, clickEnvelope: 0,
  gear: 1, automatic: true, headlights: false, braking: false,
  leftSignal: false, rightSignal: false, cameraMode: 0
};
const shiftRatios = [0, 3.25, 2.10, 1.48, 1.12, 0.88];
let lastBlinkStep = -1;
let lastFrame = performance.now();
const input = { left: false, right: false, gas: false, brake: false, clutch: false };
const keyMap = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake',
  Space: 'clutch'
};
const keyboard = new Set();

function resetCar() {
  car.x = 0; car.z = 0; car.yaw = 0; car.vLong = 0; car.vLat = 0;
  car.yawRate = 0; car.steer = 0; car.rpm = 900; car.clutch = 0;
  car.wheelAngle = 0; car.gear = 1; car.indicatorTimer = 0;
  car.braking = false; car.leftSignal = false; car.rightSignal = false;
}

function playTick() {
  if (!audio.ctx || audio.ctx.state !== 'running') return;
  const osc = audio.ctx.createOscillator();
  const gain = audio.ctx.createGain();
  osc.type = 'square'; osc.frequency.value = 1450;
  gain.gain.setValueAtTime(0.0001, audio.ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.055, audio.ctx.currentTime + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.ctx.currentTime + 0.045);
  osc.connect(gain); gain.connect(audio.master);
  osc.start(); osc.stop(audio.ctx.currentTime + 0.05);
}

const audio = { ctx: null, master: null, engineGain: null, squealGain: null, oscA: null, oscB: null, noise: null };
function startAudio() {
  if (audio.ctx) { audio.ctx.resume().catch(() => {}); return; }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  try {
    const ctx = new AudioContextClass();
    const master = ctx.createGain(); master.gain.value = 0.48; master.connect(ctx.destination);
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1500; filter.connect(master);
    const engineGain = ctx.createGain(); engineGain.gain.value = 0.055; engineGain.connect(filter);
    const oscA = ctx.createOscillator(); oscA.type = 'sawtooth'; oscA.frequency.value = 72; oscA.connect(engineGain); oscA.start();
    const oscB = ctx.createOscillator(); oscB.type = 'triangle'; oscB.frequency.value = 144; oscB.connect(engineGain); oscB.start();
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource(); noise.buffer = buffer; noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter(); noiseFilter.type = 'lowpass'; noiseFilter.frequency.value = 1800;
    const squealGain = ctx.createGain(); squealGain.gain.value = 0;
    noise.connect(noiseFilter); noiseFilter.connect(squealGain); squealGain.connect(master); noise.start();
    Object.assign(audio, { ctx, master, engineGain, squealGain, oscA, oscB, noise });
  } catch (e) { console.warn('Audio unavailable:', e); }
}
function updateAudio() {
  if (!audio.ctx) return;
  const freq = 38 + car.rpm * 0.038;
  audio.oscA.frequency.setTargetAtTime(freq, audio.ctx.currentTime, 0.06);
  audio.oscB.frequency.setTargetAtTime(freq * 2, audio.ctx.currentTime, 0.06);
  const squeal = clamp(Math.abs(car.vLat) * 0.018 + Math.abs(car.steer) * Math.abs(car.vLong) * 0.0025, 0, 0.12);
  audio.squealGain.gain.setTargetAtTime(squeal, audio.ctx.currentTime, 0.08);
  audio.engineGain.gain.setTargetAtTime(0.035 + clamp(car.rpm / 8000, 0, 1) * 0.05, audio.ctx.currentTime, 0.08);
}

function updateCar(dt) {
  const speed = Math.abs(car.vLong);
  let steerInput = (input.right || keyboard.has('ArrowRight') || keyboard.has('KeyD') ? 1 : 0)
                  - (input.left || keyboard.has('ArrowLeft') || keyboard.has('KeyA') ? 1 : 0);
  const throttle = (input.gas || keyboard.has('ArrowUp') || keyboard.has('KeyW')) ? 1 : 0;
  const brake = (input.brake || keyboard.has('ArrowDown') || keyboard.has('KeyS')) ? 1 : 0;
  car.clutch = (!car.automatic && (input.clutch || keyboard.has('Space'))) ? 1 : 0;
  car.braking = brake > 0;
  car.indicatorTimer += dt;
  let maxSteer, desiredSteer, torque, driveAccel, desiredYaw, grip, drag;

  maxSteer = (31 * DEG) / (1 + speed * 0.030);
  desiredSteer = clamp(steerInput, -1, 1) * maxSteer;
  car.steer += (desiredSteer - car.steer) * clamp(dt * 5.5, 0, 1);

  if (car.clutch > 0.5) {
    car.rpm = 900 + throttle * 5700;
    torque = 0.85;
    driveAccel = 0;
  } else if (car.gear === 0) {
    car.rpm = 900 + speed * 180;
    torque = 0.78;
    driveAccel = -throttle * 3.6 * torque;
  } else {
    const ratio = shiftRatios[car.gear];
    car.rpm = 900 + speed * 60 / (2 * Math.PI * 0.34) * ratio * 3.1;
    car.rpm = clamp(car.rpm, 900, 7800);
    torque = clamp(1 - Math.abs(car.rpm - 4300) / 9000, 0.48, 1.08);
    driveAccel = throttle * (7.2 * torque) * (0.72 + 0.28 * ratio / 3.25);
    if (car.rpm > 7300) driveAccel *= 0.35;
  }
  if (car.automatic && car.gear > 0) {
    if (car.rpm > 6900 && car.gear < 5) { car.gear++; car.clickEnvelope = 0.7; }
    else if (car.rpm < 2200 && car.gear > 1 && throttle > 0.1) { car.gear--; car.clickEnvelope = 0.5; }
  }
  drag = 0.018 * car.vLong * Math.abs(car.vLong) + 0.22 * car.vLong;
  car.vLong += (driveAccel - drag) * dt;
  if (brake > 0) {
    car.vLong -= (car.vLong >= 0 ? 1 : -1) * 13 * brake * dt;
    if (Math.abs(car.vLong) < 0.25) car.vLong = 0;
  }
  car.vLong = clamp(car.vLong, -13, 55);
  desiredYaw = (car.vLong * Math.tan(car.steer)) / 2.55;
  grip = clamp(1 - Math.abs(car.vLong * desiredYaw) / 18, 0.38, 1);
  if (brake > 0.75 && speed > 8) grip *= 0.88;
  car.yawRate += (desiredYaw - car.yawRate) * clamp(dt * (2.5 + grip * 3), 0, 1);
  const slipTarget = -Math.abs(car.vLong) * Math.tan(car.steer) * (1 - grip) * 0.46;
  car.vLat += (slipTarget - car.vLat) * clamp(dt * (2.4 + grip * 2.4), 0, 1);
  car.vLat *= 1 - clamp(dt * 0.10, 0, 0.1);
  car.yaw += car.yawRate * dt;
  car.x += (Math.sin(car.yaw) * car.vLong + Math.cos(car.yaw) * car.vLat) * dt;
  car.z += (Math.cos(car.yaw) * car.vLong - Math.sin(car.yaw) * car.vLat) * dt;
  car.wheelAngle -= car.vLong * dt / 0.365;

  const blinkStep = Math.floor(car.indicatorTimer * 2);
  if ((car.leftSignal || car.rightSignal) && blinkStep !== lastBlinkStep) playTick();
  lastBlinkStep = blinkStep;
}

function applyAction(action) {
  startAudio();
  switch (action) {
    case 'lights': car.headlights = !car.headlights; break;
    case 'mode': car.automatic = !car.automatic; car.clickEnvelope = 0.9; break;
    case 'camera': car.cameraMode = 1 - car.cameraMode; break;
    case 'reset': resetCar(); break;
    case 'leftSignal': car.leftSignal = !car.leftSignal; if (car.leftSignal) car.rightSignal = false; car.indicatorTimer = 0; playTick(); break;
    case 'rightSignal': car.rightSignal = !car.rightSignal; if (car.rightSignal) car.leftSignal = false; car.indicatorTimer = 0; playTick(); break;
    case 'up':
      if (car.automatic) { if (Math.abs(car.vLong) < 0.8) car.gear = 1; }
      else if (car.clutch > 0.5 && car.gear < 5) { car.gear++; car.clickEnvelope = 0.8; }
      break;
    case 'down':
      if (car.automatic) { if (Math.abs(car.vLong) < 0.8) car.gear = 0; }
      else if (car.clutch > 0.5 && car.gear > 0) { car.gear--; car.clickEnvelope = 0.8; }
      break;
  }
}

// Touch controls: hold-buttons stay active until released, including when a finger leaves the button.
document.querySelectorAll('[data-hold]').forEach((button) => {
  const name = button.dataset.hold;
  const down = (event) => { event.preventDefault(); startAudio(); input[name] = true; button.classList.add('active'); try { button.setPointerCapture(event.pointerId); } catch (_) {} };
  const up = (event) => { event.preventDefault(); input[name] = false; button.classList.remove('active'); };
  button.addEventListener('pointerdown', down);
  button.addEventListener('pointerup', up);
  button.addEventListener('pointercancel', up);
  button.addEventListener('lostpointercapture', up);
});
document.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => applyAction(button.dataset.action)));
$('lightsBtn').addEventListener('click', () => applyAction('lights'));
$('modeBtn').addEventListener('click', () => applyAction('mode'));
$('cameraBtn').addEventListener('click', () => applyAction('camera'));
$('resetBtn').addEventListener('click', () => applyAction('reset'));
$('leftSignalBtn').addEventListener('click', () => applyAction('leftSignal'));
$('rightSignalBtn').addEventListener('click', () => applyAction('rightSignal'));
window.addEventListener('keydown', (event) => {
  if (keyMap[event.code]) { keyboard.add(event.code); startAudio(); event.preventDefault(); }
  if (event.repeat) return;
  if (event.code === 'KeyL') applyAction('lights');
  if (event.code === 'KeyC') applyAction('camera');
  if (event.code === 'KeyM') applyAction('mode');
  if (event.code === 'KeyQ') applyAction('leftSignal');
  if (event.code === 'KeyE') applyAction('rightSignal');
  if (event.code === 'KeyR') applyAction('reset');
  if (event.code === 'Equal' || event.code === 'NumpadAdd') applyAction('up');
  if (event.code === 'Minus' || event.code === 'NumpadSubtract') applyAction('down');
});
window.addEventListener('keyup', (event) => { keyboard.delete(event.code); });
window.addEventListener('blur', () => { keyboard.clear(); Object.keys(input).forEach(k => input[k] = false); });

function updateVisuals(dt) {
  carRoot.position.set(car.x, 0, car.z);
  carRoot.rotation.y = car.yaw;
  wheelVisuals.forEach(({ pivot, spin, isFront }) => {
    pivot.rotation.y = isFront ? car.steer : 0;
    spin.rotation.x = car.wheelAngle;
  });
  steeringWheel.rotation.z = -car.steer * 1.7;
  headMeshes.forEach(mesh => mesh.material = car.headlights ? mats.headOn : mats.headOff);
  tailMeshes.forEach(mesh => mesh.material = car.braking ? mats.tailOn : mats.tailOff);
  const blink = (Math.floor(car.indicatorTimer * 2) % 2) === 0;
  leftIndicators.forEach(mesh => mesh.material = car.leftSignal && blink ? mats.amberOn : mats.amberOff);
  rightIndicators.forEach(mesh => mesh.material = car.rightSignal && blink ? mats.amberOn : mats.amberOff);
  headSpots.forEach(spot => spot.intensity = car.headlights ? 3.6 : 0);

  const forward = new THREE.Vector3(Math.sin(car.yaw), 0, Math.cos(car.yaw));
  if (car.cameraMode === 0) {
    const desired = new THREE.Vector3(car.x, 0, car.z).addScaledVector(forward, -8.4);
    desired.y = 3.6 + Math.min(Math.abs(car.vLong) * 0.018, 0.7);
    camera.position.lerp(desired, 1 - Math.exp(-dt * 4.8));
    const target = new THREE.Vector3(car.x, 0.8, car.z).addScaledVector(forward, 1.5);
    camera.lookAt(target);
  } else {
    const localEye = new THREE.Vector3(-0.42, 1.31, 0.35);
    const eye = carRoot.localToWorld(localEye.clone());
    const target = eye.clone().addScaledVector(forward, 18);
    target.y = eye.y - 0.12;
    camera.position.copy(eye);
    camera.lookAt(target);
  }
}

function updateHud() {
  const speed = Math.round(Math.abs(car.vLong) * 3.6);
  $('speed').textContent = String(speed);
  $('rpm').textContent = String(Math.round(car.rpm));
  $('rpmBar').style.width = `${clamp(car.rpm / 8000 * 100, 0, 100)}%`;
  $('gear').textContent = car.gear === 0 ? 'R' : String(car.gear);
  $('mode').textContent = car.automatic ? 'AUTO' : 'MANUAL';
  $('headStatus').textContent = `ФАРЫ: ${car.headlights ? 'ВКЛ' : 'ВЫКЛ'}`;
  $('headStatus').classList.toggle('on', car.headlights);
  $('leftStatus').classList.toggle('on', car.leftSignal && (Math.floor(car.indicatorTimer * 2) % 2 === 0));
  $('rightStatus').classList.toggle('on', car.rightSignal && (Math.floor(car.indicatorTimer * 2) % 2 === 0));
  $('modeBtn').classList.toggle('active', !car.automatic);
  $('lightsBtn').classList.toggle('active', car.headlights);
  $('leftSignalBtn').classList.toggle('active', car.leftSignal);
  $('rightSignalBtn').classList.toggle('active', car.rightSignal);
  $('cameraBtn').classList.toggle('active', car.cameraMode === 1);
  $('hint').style.opacity = speed > 0 || car.headlights ? '0' : '.76';
}

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', resize);

function frame(now) {
  const dt = clamp((now - lastFrame) / 1000, 0.001, 0.045);
  lastFrame = now;
  updateCar(dt);
  updateVisuals(dt);
  updateHud();
  updateAudio();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
resetCar();
updateVisuals(0.016);
updateHud();
requestAnimationFrame(frame);
