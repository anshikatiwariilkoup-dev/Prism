# Prism — Interactive STEM Simulation Platform

[![GitHub Repository](https://img.shields.io/badge/GitHub-nitinpandey--dev%2FPrism-8B5CF6?logo=github&style=flat-square)](https://github.com/nitinpandey-dev/Prism)

> **Official Repository:** [https://github.com/nitinpandey-dev/Prism](https://github.com/nitinpandey-dev/Prism)

Prism is a student-focused, interactive STEM simulation platform designed to turn hard-to-picture mathematical, physical, and chemical concepts into intuitive, interactive 3D visualizations with real-time computation.

---

## 🔬 Core Learning Modules

### 1. ⬡ Solid State Chemistry (Flagship Module)
- **Interactive 3D Unit Cell Viewer**: Renders Simple Cubic (SC), Body-Centred Cubic (BCC), and Face-Centred Cubic (FCC) lattices with smooth OrbitControls and lighting.
- **Void Visualizer**: Highlights Octahedral and Tetrahedral interstitial voids inside FCC structures.
- **Atomic Packing Factor (APF)**: Exact SymPy-derived formulas rendered in KaTeX.
- **Density Calculator**: Substitutes student inputs into $d = \frac{Z \times M}{a^3 \times N_A}$ with complete step-by-step worked LaTeX.
- **Guided Lesson & Defects**: Schottky and Frenkel defect diagrams, band theory, semiconductor doping, and magnetic properties.

### 2. ⛸ Friction & Motion (Skate Lab)
- **11-Screen Guided Sequence**: An inquiry-driven learning flow for mechanics (Discovery → Hypothesis → Experimentation → Results → Mathematical Derivation → Emergency Stop Challenge → Rewards).
- **Physical Parameter Testing**: Compare Ice ($\mu = 0.03$), Wood ($\mu = 0.20$), Concrete ($\mu = 0.50$), and Rubber ($\mu = 0.80$).
- **Mass-Cancellation Principle**: Visualizes why deceleration $a = \mu g$ and stopping distance $d = \frac{v_0^2}{2\mu g}$ are independent of skater mass.
- **Challenge Mode**: Interactive target challenge to safely stop Alex before the barrier with adaptive hints.
- **Local Persistence**: Progress and achievement badges are stored in local storage (`prism_skatelab_v1`).

---

## 🏛 Architecture

```
Browser (Student)
   → React Frontend  (Three.js · Plotly · KaTeX)   — port 5173 (Vite)
   → FastAPI Backend (REST API + Pydantic validation)  — port 8000
   → Python Engine   (NumPy · SciPy · SymPy)       — app/engine/
```

> **Design Principle:** FastAPI validates requests via Pydantic and delegates all computation to the Python Engine. Computation logic is strictly encapsulated in `app/engine/lattice.py` and `app/engine/friction.py`.

---

## 🚀 Running Locally

### Prerequisites
- Python 3.11+
- Node.js 18+ & npm

### Terminal 1 — Backend (FastAPI + Python Engine)
```bash
cd prism/backend

# Create virtual environment
python -m venv .venv

# Windows PowerShell
.\.venv\Scripts\Activate.ps1

# macOS / Linux
# source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start API server
uvicorn app.main:app --reload --port 8000
```
- API Base: [http://localhost:8000](http://localhost:8000)
- Swagger Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Terminal 2 — Frontend (React 18 + Vite)
```bash
cd prism/frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```
- Web Application: [http://localhost:5173](http://localhost:5173)

---

## 🧪 Test Suite

Run all unit, integration, and physics validation tests:
```bash
cd prism/backend
pytest tests/ -v
```
All 14 unit and integration tests verify:
- Solid State lattice coordinates, nearest-neighbor distance (NND), APF %, and density formulas.
- Friction mechanics: stopping time, stopping distance, velocity time-series, and kinetic energy conservation.

---

## 📡 REST API Endpoints

### Solid State Simulation
`POST /api/simulations/solid-state/`
```json
{ "lattice": "FCC", "scale": 1.0 }
```

### Density Calculation
`POST /api/simulations/solid-state/density`
```json
{ "lattice": "FCC", "edge_length_pm": 361.0, "molar_mass_g_per_mol": 63.55 }
```

### Friction Simulation
`POST /api/simulations/friction/`
```json
{ "surface": "ice", "mass_kg": 60.0, "initial_velocity_ms": 5.0 }
```

---

## 🔗 Repository Reference
- GitHub: [https://github.com/nitinpandey-dev/Prism](https://github.com/nitinpandey-dev/Prism)
