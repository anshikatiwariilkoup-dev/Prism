# Prism — Crystal Lattice Simulator

A locally-runnable interactive simulation platform for visualizing solid state chemistry concepts. This flagship module features a 3D crystal lattice visualizer (Simple Cubic, BCC, FCC), a full guided lesson, density calculator, and defect/band-gap reference panels.

---

## Architecture

```
Browser (Student)
   → React Frontend  (Three.js · Plotly · KaTeX)   — port 5173
   → FastAPI Backend (REST API + Pydantic validation)  — port 8000
   → Python Engine   (NumPy · SciPy · SymPy)       — app/engine/lattice.py
```

> **Design principle:** FastAPI's *only* job is to validate requests (Pydantic) and call the Python Engine. All math lives exclusively in `app/engine/lattice.py`.

---

## Prerequisites

| Tool | Minimum version | Install |
|------|----------------|---------|
| Python | 3.11+ | [python.org](https://python.org) |
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| npm | 9+ | bundled with Node |

---

## Quick Start (Two Terminals)

### Terminal 1 — Backend

```bash
cd prism/backend

# Create and activate a virtual environment
python -m venv .venv

# Windows PowerShell
.\.venv\Scripts\Activate.ps1

# macOS / Linux
# source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the API server
uvicorn app.main:app --reload --port 8000
```

The API will be available at **http://localhost:8000**  
Interactive docs: **http://localhost:8000/docs**

---

### Terminal 2 — Frontend

```bash
cd prism/frontend

# Install npm packages (first time only — takes ~30 seconds)
npm install

# Start the dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Running Tests

With the virtual environment activated:

```bash
cd prism/backend
pytest tests/ -v
```

The test suite covers:
- `atoms_per_cell` — SC=1, BCC=2, FCC=4
- `coordination_number` — SC=6, BCC=8, FCC=12
- `packing_efficiency_percent` — within 0.1% of theoretical values
- `nearest_neighbor_distance` — within 0.1% of SC=1.0, BCC=√3/2, FCC=1/√2
- `generate_lattice` — unique atom counts for 2×2×2 supercells
- `calculate_density` — returns positive float for Iron (Fe, BCC)
- API integration tests for both endpoints via `TestClient`

---

## API Contract

### `POST /api/simulations/solid-state/`

**Request**
```json
{ "lattice": "SC" | "BCC" | "FCC", "scale": 1.0 }
```

**Response**
```json
{
  "atoms": [[x, y, z], ...],
  "atoms_per_cell": 4,
  "coordination_number": 12,
  "packing_efficiency_percent": 74.05,
  "nearest_neighbor_distance": 0.707107,
  "packing_factor_formula_latex": "\\text{APF} = \\frac{\\sqrt{2} \\pi}{6}"
}
```

---

### `POST /api/simulations/solid-state/density`

**Request**
```json
{
  "lattice": "FCC",
  "edge_length_pm": 361.0,
  "molar_mass_g_per_mol": 63.55
}
```

**Response**
```json
{
  "density_g_per_cm3": 8.9123,
  "formula_latex": "d = \\frac{Z \\times M}{a^3 \\times N_A} = \\frac{4 \\times 63.55}{(361.0 \\times 10^{-10}\\,\\text{cm})^3 \\times 6.022 \\times 10^{23}} = 8.9123\\,\\text{g/cm}^3"
}
```

---

## Folder Structure

```
prism/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app + CORS
│   │   ├── models.py                # Pydantic schemas
│   │   ├── routers/
│   │   │   └── solid_state.py       # REST endpoints (no math here)
│   │   └── engine/
│   │       └── lattice.py           # ALL computation (NumPy/SciPy/SymPy)
│   ├── requirements.txt
│   └── tests/
│       └── test_lattice.py          # Unit + integration tests
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx                  # Shared state, layout
        ├── api.js                   # Fetch wrappers
        ├── index.css                # Global dark theme styles
        ├── utils/
        │   └── katex.js             # KaTeX render helper
        └── components/
            ├── LatticeViewer.jsx    # Three.js 3D scene (react-three-fiber)
            ├── ParameterPanel.jsx   # Lattice selector, scale slider, stats
            ├── RealWorldPanel.jsx   # Real material examples per lattice
            ├── GuidedLesson.jsx     # Full lesson with collapsible sections
            ├── DensityCalculator.jsx # Interactive density form + KaTeX result
            ├── DefectsPanel.jsx     # Schottky/Frenkel/non-stoich SVGs
            ├── ElectricalMagneticPanel.jsx # Band theory SVG + mag. table
            └── PackingChart.jsx     # Plotly packing efficiency bar chart
```

---

## Features at a Glance

| Feature | Details |
|---------|---------|
| **3D Viewer** | react-three-fiber Canvas, OrbitControls with damping, atom coloring by role (corner=purple, BCC body=amber, FCC face=light violet), unit cell wireframe |
| **FCC Void Toggle** | Highlights octahedral (teal) and tetrahedral (teal, smaller) void positions |
| **Live Stats** | Atoms/cell, coordination number, packing efficiency bar, NND — all from API |
| **Density Calculator** | Student inputs molar mass + edge length → full worked LaTeX formula via KaTeX |
| **Guided Lesson** | 10 collapsible sections: 4 interactive (live-tied to 3D state) + 6 reference |
| **Defects Panel** | Schottky & Frenkel SVG diagrams + non-stoichiometric & impurity defect text |
| **Band Theory** | SVG comparing conductor/semiconductor/insulator band gaps; n-type/p-type doping |
| **Packing Chart** | Plotly bar chart: SC 52.4% / BCC 68.0% / FCC 74.0% |
| **Dark Glassmorphism UI** | `#0B0E14` base, `#8B5CF6` accent, Sora + Inter fonts, `backdrop-filter: blur` |

---

## Troubleshooting

**`ModuleNotFoundError: No module named 'app'`**  
Make sure you're running `uvicorn` from inside `prism/backend/` (not from `prism/`).

**CORS error in the browser**  
Ensure the backend is running on port 8000 and the frontend on port 5173. The CORS config in `main.py` explicitly allows `http://localhost:5173`.

**`npm install` fails on `react-plotly.js`**  
Run `npm install --legacy-peer-deps` — Plotly's peer dep declarations lag behind React 18.

**3D scene is blank / atoms don't appear**  
Check the browser console. If you see `Cannot read properties of undefined (reading '0')`, the backend may not be running — start it first, then refresh the frontend.
