# ICHOR — Blood × WebAssembly Physics Studio

Four real-time, zero-GC physics simulations written in **pure safe [Blood](https://blood-lang.org/)** (`v0.0.23`), compiled straight to a freestanding **95 KB raw / ~26 KB gzipped WebAssembly binary** with **zero imports** and **zero `std.Unsafe`**.

Ready to deploy straight to **GitHub Pages** with zero build step.

## Engines inside `ichor.wasm`

| Key | Engine | What runs in Blood Wasm | Speed (Node/Wasm) |
|---|---|---|---|
| `1` | **Fluid** | Jos Stam Navier-Stokes Stable Fluids, vorticity confinement, Gauss-Seidel pressure projection, sculpted obstacles (Kármán vortex streets), 14,000 tracer particles, optional velocity vector overlay | ~187 FPS |
| `2` | **Slime** | *Physarum polycephalum* chemotaxis network with **32,000 autonomous sensory agents** & 3×3 trail diffusion | ~277 FPS |
| `3` | **Chem** | Gray-Scott reaction-diffusion PDE (8 substeps/frame) with embossed surface-normal specular lighting | ~545 FPS |
| `4` | **Alchemy** | Thermal falling-sand & chemical automata (Sand, Water, Oil, Fire, Wood, Stone, Acid, Steam, Smoke) with radiant glow | ~4,170 FPS |

## Highlights

- **Zero imports (`imports: []`)** — completely freestanding `wasm32-unknown-unknown --emit cdylib --opt 3`.
- **Zero GC pauses & zero per-frame allocations** — JS allocates a flat ~1.35 MB linear memory arena once via `blood_alloc`.
- **Zero `std.Unsafe`** — 100% safe Blood slices across all four engines.
- **Built-in Blood Source Inspector (`C`)** — inspects the live `src/*.blood` files and Wasm exports directly inside the app.
- **Generative Bio-Synth Audio (`M`)** — optional WebAudio drone & shimmer modulated by Blood's live `stats[]` telemetry.
- **5 Curated Palettes (`P`)** — Ichor, Abyss, Corona, Algae, Obsidian.
- **Screenshot export (`S`)**, Pause (`Space`), Reset (`R`), Fullscreen (`F`), Vector overlay (`V` in Fluid mode).

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Rebuild `ichor.wasm` from Blood source

Requires [Blood `0.0.23+`](https://github.com/anomalyco/blood) and `wasm-ld` (from LLVM `lld`):

```sh
blood check
blood test
blood lint
blood build ichor --target wasm32-unknown-unknown --emit cdylib --opt 3 -o ichor.wasm
```

## Deploy to GitHub Pages

1. Push this repository to GitHub (the prebuilt `ichor.wasm` is already committed).
2. In **Settings → Pages**, either:
   - choose **Source: GitHub Actions** (uses `.github/workflows/pages.yml`), **or**
   - choose **Deploy from a branch** → `main` / `/ (root)`.

Because `.nojekyll` is included and `ichor.wasm` has zero external dependencies, it runs immediately on GitHub Pages.
