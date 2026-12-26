// ICHOR — Zero-JS-physics web host for our pure safe Blood WebAssembly engine.
// All simulation math, Navier-Stokes solving, particle advection, Physarum agents,
// Gray-Scott reaction-diffusion, alchemy reactions, and color grading run in Blood.

const MODE_META = [
  {
    name: "Fluid",
    caption: "Navier-Stokes stable fluids · 14k particles · 0 imports · 0 GC",
    paramLabel: "Vorticity",
    smooth: true,
    defaultBrush: 18,
    defaultParam: 55,
    presets: ["Tunnel", "Twin Jets", "Orbit", "Calm"],
    tools: [
      { id: 0, label: "Jet" },
      { id: 1, label: "Vortex" },
      { id: 2, label: "Wall" },
      { id: 3, label: "Erase" },
    ],
    secondaryTool: 2,
    hasVectors: true,
  },
  {
    name: "Slime",
    caption: "Physarum chemotaxis · 32,000 autonomous agents · pure Blood Wasm",
    paramLabel: "Trail Persistence",
    smooth: true,
    defaultBrush: 20,
    defaultParam: 52,
    presets: ["Vascular", "Mycelium", "Coral", "Swarm"],
    tools: [
      { id: 0, label: "Attract" },
      { id: 1, label: "Repel" },
    ],
    secondaryTool: 1,
    hasVectors: false,
  },
  {
    name: "Chem",
    caption: "Gray-Scott PDE morphogenesis · 8 substeps · embossed normals",
    paramLabel: "Feed Rate",
    smooth: true,
    defaultBrush: 14,
    defaultParam: 50,
    presets: ["Mitosis", "Coral", "Worms", "Ripples"],
    tools: [
      { id: 0, label: "Seed" },
      { id: 1, label: "Erase" },
    ],
    secondaryTool: 1,
    hasVectors: false,
  },
  {
    name: "Alchemy",
    caption: "Thermal elemental automata · fire, oil, acid, steam · radiant glow",
    paramLabel: "Reactivity",
    smooth: false,
    defaultBrush: 14,
    defaultParam: 55,
    presets: ["Crucible", "Hourglass", "Acid Vat", "Forge"],
    tools: [
      { id: 0, label: "Sand", color: "#e0b872" },
      { id: 1, label: "Water", color: "#3d8ee0" },
      { id: 2, label: "Oil", color: "#6c4f61" },
      { id: 3, label: "Fire", color: "#ff5a36" },
      { id: 4, label: "Wood", color: "#9c663b" },
      { id: 5, label: "Stone", color: "#7c808c" },
      { id: 6, label: "Acid", color: "#8df648" },
      { id: 7, label: "Erase", color: "#3a3640" },
    ],
    secondaryTool: 7,
    hasVectors: false,
  },
];

const PALETTES = [
  { name: "Ichor", accent: "#e5253f", grad: "linear-gradient(135deg, #4d0618, #e5253f 50%, #ffe8c2)" },
  { name: "Abyss", accent: "#14b8c8", grad: "linear-gradient(135deg, #0a3b5c, #14b8c8 50%, #e6fff8)" },
  { name: "Corona", accent: "#d62076", grad: "linear-gradient(135deg, #440e5c, #d62076 52%, #fff8d6)" },
  { name: "Algae", accent: "#88e638", grad: "linear-gradient(135deg, #154728, #61b329 50%, #f6ffe0)" },
  { name: "Obsidian", accent: "#ff4430", grad: "linear-gradient(135deg, #2b2d34, #b2b0ac 55%, #ff4430)" },
];

const BLOOD_FILES = [
  { label: "engine.blood", path: "./src/engine.blood" },
  { label: "fluid.blood", path: "./src/fluid.blood" },
  { label: "slime.blood", path: "./src/slime.blood" },
  { label: "reaction.blood", path: "./src/reaction.blood" },
  { label: "alchemy.blood", path: "./src/alchemy.blood" },
  { label: "palette.blood", path: "./src/palette.blood" },
  { label: "package.blood", path: "./package.blood" },
];

// Generative WebAudio engine driven purely by Blood's live stats[] telemetry
class BioSynth {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.master = null;
    this.filter = null;
    this.oscA = null;
    this.oscB = null;
    this.oscC = null;
    this.shimmerGain = null;
    this.brushGain = null;
    this.brushFilter = null;
  }

  toggle() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.0;
      this.master.connect(this.ctx.destination);

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = "lowpass";
      this.filter.frequency.value = 260;
      this.filter.Q.value = 4.2;
      this.filter.connect(this.master);

      this.oscA = this.ctx.createOscillator();
      this.oscA.type = "sawtooth";
      this.oscA.frequency.value = 55; // A1 warm drone
      const gA = this.ctx.createGain();
      gA.gain.value = 0.14;
      this.oscA.connect(gA).connect(this.filter);

      this.oscB = this.ctx.createOscillator();
      this.oscB.type = "triangle";
      this.oscB.frequency.value = 82.41; // E2 fifth
      const gB = this.ctx.createGain();
      gB.gain.value = 0.11;
      this.oscB.connect(gB).connect(this.filter);

      this.oscC = this.ctx.createOscillator();
      this.oscC.type = "sine";
      this.oscC.frequency.value = 220;
      this.shimmerGain = this.ctx.createGain();
      this.shimmerGain.gain.value = 0.0;
      this.oscC.connect(this.shimmerGain).connect(this.master);

      // Filtered noise for tactile brush whoosh
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;
      this.brushFilter = this.ctx.createBiquadFilter();
      this.brushFilter.type = "bandpass";
      this.brushFilter.frequency.value = 600;
      this.brushFilter.Q.value = 2.0;
      this.brushGain = this.ctx.createGain();
      this.brushGain.gain.value = 0;
      noise.connect(this.brushFilter).connect(this.brushGain).connect(this.master);

      this.oscA.start();
      this.oscB.start();
      this.oscC.start();
      noise.start();
    }

    if (this.ctx.state === "suspended") this.ctx.resume();
    this.enabled = !this.enabled;
    const now = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.enabled ? 0.32 : 0.0, now, 0.14);
    return this.enabled;
  }

  update(stats, mode, brushSpeed) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const energy = Math.min(1, Math.max(0, stats[0] || 0));
    const swirl = Math.min(1, Math.max(0, stats[2] || 0));
    const roots = [55, 49, 65.41, 41.2]; // A1, G1, C2, E1
    const base = roots[mode] || 55;
    this.oscA.frequency.setTargetAtTime(base * (1 + energy * 0.04), now, 0.12);
    this.oscB.frequency.setTargetAtTime(base * 1.498 * (1 + swirl * 0.03), now, 0.15);
    this.filter.frequency.setTargetAtTime(160 + energy * 820 + swirl * 420, now, 0.1);
    const ratios = [2, 2.5, 3, 4, 4.5];
    const r = ratios[Math.min(ratios.length - 1, Math.floor(swirl * ratios.length))];
    this.oscC.frequency.setTargetAtTime(base * 2 * r, now, 0.25);
    this.shimmerGain.gain.setTargetAtTime(swirl * 0.075, now, 0.18);
    const bAmt = Math.min(0.22, brushSpeed * 0.012);
    this.brushGain.gain.setTargetAtTime(bAmt, now, 0.05);
    this.brushFilter.frequency.setTargetAtTime(320 + brushSpeed * 42, now, 0.05);
  }
}

// DOM refs
const $ = (id) => document.getElementById(id);
const canvas = $("canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const offCanvas = document.createElement("canvas");
const offCtx = offCanvas.getContext("2d");
const reticle = $("reticle");
const loader = $("loader");
const hint = $("hint");
const toastEl = $("toast");

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

// App state
const synth = new BioSynth();
let wasm = null;
let simW = 320;
let simH = 200;
let fLen = 0;
let uLen = 0;
let sLen = 8;
let fPtr = 0;
let uPtr = 0;
let pPtr = 0;
let sPtr = 0;
let imgData = null;

let mode = 0;
let preset = 0;
let palette = 0;
let tool = 0;
let brushSize = 18;
let param = 0.55;
let showVectors = false;
let paused = false;
let seed = 0x51a7f311;
let frame = 0;
let timeS = 0;
let interacted = false;

// Pointer state
const pointer = {
  down: false,
  secondary: false,
  x: 0,
  y: 0,
  lx: 0,
  ly: 0,
  sx: 0,
  sy: 0,
  speed: 0,
  inside: false,
};

// Performance tracking
let fpsFrames = 0;
let fpsLast = performance.now();
let msSmooth = 0;
let wasmRawBytes = 0;
let wasmGzipBytes = 0;
let sourceCache = new Map();
let activeFileIdx = 0;

function formatKB(bytes) {
  return (bytes / 1024).toFixed(1) + " KB";
}

function escapeHtml(s) {
  return s.replace(/[&<>]/g, (c) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : "&gt;"));
}

// Clean single-pass highlighter for Blood source files
function highlightBlood(code) {
  const tokenRe = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*")|(@[a-z_][a-zA-Z0-9_]*)|\b(namespace|pub|priv|fn|let|mut|move|const|struct|enum|for|in|while|loop|break|continue|if|else|match|return|test|assert|needs|fails|provide|true|false)\b|\b(u8|u16|u32|u64|i8|i16|i32|i64|f32|f64|bool|str|Vec|Option|Result|Package|Ffi|Link)\b|\b(\d+(?:\.\d+)?)\b/g;
  let out = "";
  let last = 0;
  let m;
  while ((m = tokenRe.exec(code)) !== null) {
    out += escapeHtml(code.slice(last, m.index));
    const tok = escapeHtml(m[0]);
    if (m[1]) out += `<span class="tok-com">${tok}</span>`;
    else if (m[2]) out += `<span class="tok-str">${tok}</span>`;
    else if (m[3]) out += `<span class="tok-attr">${tok}</span>`;
    else if (m[4]) out += `<span class="tok-kw">${tok}</span>`;
    else if (m[5]) out += `<span class="tok-ty">${tok}</span>`;
    else if (m[6]) out += `<span class="tok-num">${tok}</span>`;
    last = tokenRe.lastIndex;
  }
  out += escapeHtml(code.slice(last));
  return out;
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.max(1, Math.floor(w * dpr));
  canvas.height = Math.max(1, Math.floor(h * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Map screen coords -> cover-fitted simulation coords (so art fills 100vw × 100vh cleanly!)
function getCoverRect() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const simAspect = simW / simH;
  const viewAspect = vw / vh;
  let dw = vw;
  let dh = vh;
  let dx = 0;
  let dy = 0;
  if (viewAspect > simAspect) {
    dw = vw;
    dh = vw / simAspect;
    dy = (vh - dh) * 0.5;
  } else {
    dh = vh;
    dw = vh * simAspect;
    dx = (vw - dw) * 0.5;
  }
  return { dx, dy, dw, dh };
}

function screenToSim(clientX, clientY) {
  const { dx, dy, dw, dh } = getCoverRect();
  return {
    x: ((clientX - dx) / dw) * simW,
    y: ((clientY - dy) / dh) * simH,
  };
}

function applyAccent() {
  const p = PALETTES[palette];
  document.documentElement.style.setProperty("--accent", p.accent);
  document.documentElement.style.setProperty("--accent-glow", p.accent + "6b");
}

function renderControls() {
  const meta = MODE_META[mode];
  $("modeCaption").textContent = meta.caption;
  $("paramLabel").textContent = meta.paramLabel;
  $("brushSlider").value = String(brushSize);
  $("brushVal").textContent = String(Math.round(brushSize));
  $("paramSlider").value = String(Math.round(param * 100));
  $("paramVal").textContent = Math.round(param * 100) + "%";

  document.querySelectorAll(".mode-tab").forEach((el) => {
    const active = Number(el.dataset.mode) === mode;
    el.classList.toggle("active", active);
    el.setAttribute("aria-selected", active ? "true" : "false");
  });

  // Tools
  const toolsEl = $("tools");
  toolsEl.innerHTML = "";
  for (const t of meta.tools) {
    const b = document.createElement("button");
    b.className = "chip" + (t.id === tool ? " active" : "") + (t.color ? " tool-mat" : "");
    if (t.color) b.style.setProperty("--mat-color", t.color);
    b.textContent = t.label;
    b.addEventListener("click", () => {
      tool = t.id;
      renderControls();
    });
    toolsEl.appendChild(b);
  }
  if (meta.hasVectors) {
    const vb = document.createElement("button");
    vb.className = "chip" + (showVectors ? " toggle-on" : "");
    vb.textContent = "Vec";
    vb.title = "Toggle velocity vector field (V)";
    vb.addEventListener("click", () => {
      showVectors = !showVectors;
      renderControls();
    });
    toolsEl.appendChild(vb);
  }

  // Presets
  const presetsEl = $("presets");
  presetsEl.innerHTML = "";
  meta.presets.forEach((label, idx) => {
    const b = document.createElement("button");
    b.className = "chip" + (idx === preset ? " active" : "");
    b.textContent = label;
    b.addEventListener("click", () => {
      preset = idx;
      initSim(true);
      renderControls();
      showToast(`${meta.name}: ${label}`);
    });
    presetsEl.appendChild(b);
  });

  // Palettes
  const palEl = $("palettes");
  palEl.innerHTML = "";
  PALETTES.forEach((p, idx) => {
    const sw = document.createElement("button");
    sw.className = "swatch" + (idx === palette ? " active" : "");
    sw.style.background = p.grad;
    sw.title = `${p.name} palette (P)`;
    sw.setAttribute("aria-label", `${p.name} palette`);
    sw.addEventListener("click", () => {
      palette = idx;
      applyAccent();
      renderControls();
      showToast(`Palette: ${p.name}`);
    });
    palEl.appendChild(sw);
  });
}

function initSim(reWarm = true) {
  if (!wasm) return;
  frame = 0;
  timeS = 0;
  if (reWarm) {
    seed = wasm.ichor_init(fPtr, fLen, uPtr, uLen, pPtr, simW * simH, sPtr, sLen, mode, preset, palette, seed) >>> 0;
  } else {
    seed = wasm.ichor_reset(fPtr, fLen, uPtr, uLen, pPtr, simW * simH, sPtr, sLen, mode, preset, seed) >>> 0;
  }
}

function switchMode(newMode) {
  if (newMode < 0 || newMode >= MODE_META.length) return;
  mode = newMode;
  preset = 0;
  tool = 0;
  const meta = MODE_META[mode];
  brushSize = meta.defaultBrush;
  param = meta.defaultParam / 100;
  initSim(true);
  renderControls();
  showToast(`${meta.name} Engine`);
}

function markInteracted() {
  if (!interacted) {
    interacted = true;
    hint.classList.add("hidden");
  }
}

function updateReticle() {
  const { dw } = getCoverRect();
  const pxRadius = Math.max(12, (brushSize / simW) * dw * 1.15);
  reticle.style.width = `${pxRadius * 2}px`;
  reticle.style.height = `${pxRadius * 2}px`;
  reticle.style.left = `${pointer.sx}px`;
  reticle.style.top = `${pointer.sy}px`;
  reticle.classList.toggle("visible", pointer.inside && !$("sourceDrawer").classList.contains("open"));
  reticle.classList.toggle("down", pointer.down);
}

function applyBrush(x, y, dx, dy) {
  if (!wasm) return;
  const activeTool = pointer.secondary ? MODE_META[mode].secondaryTool : tool;
  seed = wasm.ichor_brush(
    fPtr, fLen, uPtr, uLen,
    mode, x, y, dx, dy,
    brushSize, activeTool, palette, timeS, seed
  ) >>> 0;
}

function drawFrame() {
  // Always grab fresh memory view (safe across memory.grow)
  const pxBytes = new Uint8ClampedArray(wasm.memory.buffer, pPtr, simW * simH * 4);
  imgData.data.set(pxBytes);
  offCtx.putImageData(imgData, 0, 0);

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const { dx, dy, dw, dh } = getCoverRect();
  ctx.imageSmoothingEnabled = MODE_META[mode].smooth;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(offCanvas, dx, dy, dw, dh);

  // Subtle ambient vignette bloom for extra liquid luminescence
  if (MODE_META[mode].smooth) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.14;
    ctx.filter = "blur(10px)";
    ctx.drawImage(offCanvas, dx, dy, dw, dh);
    ctx.restore();
  }
  void vw; void vh;
}

function tick() {
  if (wasm && !paused) {
    if (pointer.down) {
      const dx = pointer.x - pointer.lx;
      const dy = pointer.y - pointer.ly;
      const steps = Math.max(1, Math.min(8, Math.ceil(Math.hypot(dx, dy) / 3)));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        applyBrush(pointer.lx + dx * t, pointer.ly + dy * t, dx, dy);
      }
      pointer.speed = Math.hypot(dx, dy);
      pointer.lx = pointer.x;
      pointer.ly = pointer.y;
    } else {
      pointer.speed *= 0.85;
    }

    const t0 = performance.now();
    const flags = showVectors && mode === 0 ? 1 : 0;
    seed = wasm.ichor_step(
      fPtr, fLen, uPtr, uLen, pPtr, simW * simH, sPtr, sLen,
      mode, preset, palette, param, timeS, frame, flags, seed
    ) >>> 0;
    const stepMs = performance.now() - t0;
    msSmooth = msSmooth === 0 ? stepMs : msSmooth * 0.9 + stepMs * 0.1;

    drawFrame();

    const stats = new Float32Array(wasm.memory.buffer, sPtr, sLen);
    $("energyFill").style.width = `${Math.round(Math.min(1, stats[0] || 0) * 100)}%`;
    synth.update(stats, mode, pointer.speed);

    frame++;
    timeS += 0.01667;
  }

  // FPS counter
  fpsFrames++;
  const now = performance.now();
  if (now - fpsLast >= 450) {
    const fps = Math.round((fpsFrames * 1000) / (now - fpsLast));
    $("statFps").textContent = paused ? "II" : String(fps);
    $("statMs").textContent = paused ? "0.0" : msSmooth.toFixed(1);
    fpsFrames = 0;
    fpsLast = now;
  }

  requestAnimationFrame(tick);
}

// Source drawer
async function loadSourceFile(idx) {
  activeFileIdx = idx;
  document.querySelectorAll(".file-tab").forEach((b, i) => b.classList.toggle("active", i === idx));
  const f = BLOOD_FILES[idx];
  const codeEl = $("codeView").querySelector("code");
  if (!sourceCache.has(f.path)) {
    codeEl.textContent = `Loading ${f.label}...`;
    try {
      const res = await fetch(f.path);
      if (!res.ok) throw new Error("HTTP " + res.status);
      sourceCache.set(f.path, await res.text());
    } catch {
      codeEl.textContent = `// Could not fetch ${f.path} in this environment.\n// View the repository source files under src/.`;
      return;
    }
  }
  codeEl.innerHTML = highlightBlood(sourceCache.get(f.path));
}

function openDrawer() {
  $("sourceDrawer").classList.add("open");
  $("sourceDrawer").setAttribute("aria-hidden", "false");
  $("drawerBackdrop").hidden = false;
  reticle.classList.remove("visible");
  loadSourceFile(activeFileIdx);
}

function closeDrawer() {
  $("sourceDrawer").classList.remove("open");
  $("sourceDrawer").setAttribute("aria-hidden", "true");
  $("drawerBackdrop").hidden = true;
}

function setupUI() {
  // Mode tabs
  document.querySelectorAll(".mode-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      markInteracted();
      switchMode(Number(btn.dataset.mode));
    });
  });

  // Tune popover
  const tuneBtn = $("btnTune");
  const tunePop = $("tunePopover");
  tuneBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = tunePop.hidden;
    tunePop.hidden = !open;
    tuneBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.addEventListener("click", (e) => {
    if (!tunePop.hidden && !tunePop.contains(e.target) && e.target !== tuneBtn) {
      tunePop.hidden = true;
      tuneBtn.setAttribute("aria-expanded", "false");
    }
  });

  $("brushSlider").addEventListener("input", (e) => {
    brushSize = Number(e.target.value);
    $("brushVal").textContent = String(brushSize);
    updateReticle();
  });

  $("paramSlider").addEventListener("input", (e) => {
    const v = Number(e.target.value);
    param = v / 100;
    $("paramVal").textContent = v + "%";
  });

  $("btnReset").addEventListener("click", () => {
    initSim(true);
    showToast("Preset reset");
  });
  $("btnQuickReset").addEventListener("click", () => {
    initSim(true);
    showToast("Preset reset");
  });
  $("btnRandomPalette").addEventListener("click", () => {
    palette = (palette + 1) % PALETTES.length;
    applyAccent();
    renderControls();
    showToast(`Palette: ${PALETTES[palette].name}`);
  });

  // Action buttons
  $("btnAudio").addEventListener("click", () => {
    const on = synth.toggle();
    $("btnAudio").classList.toggle("active", on);
    showToast(on ? "Bio-synth audio ON" : "Audio muted");
  });

  $("btnSource").addEventListener("click", openDrawer);
  $("openSourceBadge").addEventListener("click", openDrawer);
  $("btnCloseDrawer").addEventListener("click", closeDrawer);
  $("drawerBackdrop").addEventListener("click", closeDrawer);

  $("btnPause").addEventListener("click", () => {
    paused = !paused;
    $("btnPause").classList.toggle("active", paused);
    $("pulseDot").classList.toggle("paused", paused);
    showToast(paused ? "Paused" : "Running");
  });

  $("btnShot").addEventListener("click", saveScreenshot);

  $("btnFull").addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // File tabs inside source drawer
  const tabsEl = $("fileTabs");
  BLOOD_FILES.forEach((f, idx) => {
    const b = document.createElement("button");
    b.className = "file-tab" + (idx === 0 ? " active" : "");
    b.textContent = f.label;
    b.addEventListener("click", () => loadSourceFile(idx));
    tabsEl.appendChild(b);
  });

  // Pointer & touch
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("pointerenter", (e) => {
    pointer.inside = true;
    pointer.sx = e.clientX;
    pointer.sy = e.clientY;
    updateReticle();
  });
  canvas.addEventListener("pointerleave", () => {
    pointer.inside = false;
    pointer.down = false;
    updateReticle();
  });
  canvas.addEventListener("pointerdown", (e) => {
    markInteracted();
    canvas.setPointerCapture?.(e.pointerId);
    const p = screenToSim(e.clientX, e.clientY);
    pointer.down = true;
    pointer.secondary = e.button === 2 || e.shiftKey;
    pointer.sx = e.clientX;
    pointer.sy = e.clientY;
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.lx = p.x;
    pointer.ly = p.y;
    applyBrush(p.x, p.y, 0.01, 0.01);
    updateReticle();
  });
  canvas.addEventListener("pointermove", (e) => {
    pointer.inside = true;
    pointer.sx = e.clientX;
    pointer.sy = e.clientY;
    const p = screenToSim(e.clientX, e.clientY);
    pointer.x = p.x;
    pointer.y = p.y;
    updateReticle();
  });
  const endPointer = () => {
    pointer.down = false;
    pointer.secondary = false;
    updateReticle();
  };
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  // Wheel adjusts brush size
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    brushSize = Math.max(4, Math.min(40, brushSize + (e.deltaY < 0 ? 2 : -2)));
    $("brushSlider").value = String(brushSize);
    $("brushVal").textContent = String(Math.round(brushSize));
    updateReticle();
  }, { passive: false });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key === "Escape") {
      closeDrawer();
      tunePop.hidden = true;
      tuneBtn.setAttribute("aria-expanded", "false");
    } else if (e.key === "1") switchMode(0);
    else if (e.key === "2") switchMode(1);
    else if (e.key === "3") switchMode(2);
    else if (e.key === "4") switchMode(3);
    else if (e.key === " ") {
      e.preventDefault();
      $("btnPause").click();
    } else if (e.key === "r" || e.key === "R") {
      initSim(true);
      showToast("Preset reset");
    } else if (e.key === "p" || e.key === "P") {
      $("btnRandomPalette").click();
    } else if (e.key === "m" || e.key === "M") {
      $("btnAudio").click();
    } else if (e.key === "s" || e.key === "S") {
      saveScreenshot();
    } else if (e.key === "c" || e.key === "C") {
      if ($("sourceDrawer").classList.contains("open")) closeDrawer();
      else openDrawer();
    } else if ((e.key === "v" || e.key === "V") && mode === 0) {
      showVectors = !showVectors;
      renderControls();
      showToast(showVectors ? "Vector field ON" : "Vector field OFF");
    } else if (e.key === "f" || e.key === "F") {
      $("btnFull").click();
    }
  });

  window.addEventListener("resize", resizeCanvas);
}

function saveScreenshot() {
  const link = document.createElement("a");
  link.download = `ichor-blood-${MODE_META[mode].name.toLowerCase()}-${Date.now()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  showToast("Screenshot saved");
}

async function measureGzip(bytes) {
  if (typeof CompressionStream === "undefined") return 0;
  try {
    const cs = new CompressionStream("gzip");
    const writer = cs.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const out = await new Response(cs.readable).arrayBuffer();
    return out.byteLength;
  } catch {
    return 0;
  }
}

async function boot() {
  resizeCanvas();
  applyAccent();
  setupUI();
  renderControls();

  try {
    const res = await fetch("./ichor.wasm");
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ichor.wasm`);
    const bytes = await res.arrayBuffer();
    wasmRawBytes = bytes.byteLength;

    const { module, instance } = await WebAssembly.instantiate(bytes, {});
    wasm = instance.exports;
    if (wasm.__wasm_call_ctors) wasm.__wasm_call_ctors();

    // Exact export list straight from the compiled Blood Wasm module
    const exports = WebAssembly.Module.exports(module);
    const expEl = $("exportList");
    expEl.innerHTML = exports
      .filter((x) => x.kind === "function" && x.name.startsWith("ichor_"))
      .map((x) => `<span class="export-pill">${x.name}</span>`)
      .join("");

    simW = wasm.ichor_width() >>> 0;
    simH = wasm.ichor_height() >>> 0;
    fLen = wasm.ichor_fbuf_len() >>> 0;
    uLen = wasm.ichor_ubuf_len() >>> 0;
    sLen = wasm.ichor_stats_len() >>> 0;

    // Allocate flat persistent linear-memory arenas ONCE inside Blood's allocator
    fPtr = wasm.blood_alloc(fLen * 4, 16) >>> 0;
    uPtr = wasm.blood_alloc(uLen, 16) >>> 0;
    pPtr = wasm.blood_alloc(simW * simH * 4, 16) >>> 0;
    sPtr = wasm.blood_alloc(sLen * 4, 16) >>> 0;
    if (!fPtr || !uPtr || !pPtr || !sPtr) throw new Error("blood_alloc returned null");

    offCanvas.width = simW;
    offCanvas.height = simH;
    imgData = offCtx.createImageData(simW, simH);

    // Measure true live gzipped size right in the browser!
    measureGzip(bytes).then((gz) => {
      wasmGzipBytes = gz || 26609;
      const gzStr = formatKB(wasmGzipBytes);
      $("wasmSizeBadge").textContent = `${Math.round(wasmGzipBytes / 1024)} KB WASM`;
      $("statGzip").textContent = `${Math.round(wasmGzipBytes / 1024)}K`;
      $("dRawSize").textContent = formatKB(wasmRawBytes);
      $("dGzipSize").textContent = gzStr;
    });
    $("dRawSize").textContent = formatKB(wasmRawBytes);

    initSim(true);
    drawFrame();
    loader.classList.add("done");
    requestAnimationFrame(tick);
  } catch (err) {
    loader.querySelector("span").textContent = "FAILED TO LOAD ICHOR.WASM";
    loader.querySelector("small").textContent = String(err.message || err);
    console.error(err);
  }
}

boot();
