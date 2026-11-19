# 🧪 PRISM — Science Adventure

A fully playable 3D science education game for children aged 10–15.

## 🎮 What is Science Adventure?

Science Adventure teaches real physics through gameplay — not lectures. Kids skate around a 3D skate park, discover how different surfaces feel, complete missions, and unlock scientific concepts naturally through play.

**No quizzes. No definitions. Just play and discover.**

## ✨ Features

### 🌍 Activity Worlds
| World | Status | Science |
|-------|--------|---------|
| ⛸️ Skating Park | ✅ Fully Playable | Friction, Momentum, Gravity |
| 🚲 Cycling | 🔒 Coming Soon | Forces, Energy |
| ⚽ Football | 🔒 Coming Soon | Projectile Motion |
| 🪁 Kite Flying | 🔒 Coming Soon | Lift, Drag, Air Pressure |
| 🍳 Kitchen Science | 🔒 Coming Soon | Heat, Chemistry |

### ⛸️ Skating Park (Fully Playable)
- Real-time 3D environment with Three.js / React Three Fiber
- Animated 3D skater character with leg/arm swing
- Third-person follow camera
- 4 surface types: **concrete, ice, grass, wood** with different friction
- Ramps, slopes, obstacles, trees, lamps and benches
- Realistic physics: friction, momentum, gravity, air resistance
- Full collision detection with obstacles and boundaries

### 🎯 5 Playable Missions
1. 🧊 **The Slippery Surprise** — Cross the ice patch without falling
2. ⚽ **Stop Before the Ball** — Brake precisely before the rolling ball
3. 🛤️ **The Changing Track** — Navigate concrete → ice → grass
4. ⛷️ **The Downhill Challenge** — Control speed on the slope
5. 🗺️ **Design Your Safe Route** — Apply everything you've learned

### 🔬 Discovery System
After completing each mission, a friendly popup explains the science in simple language:
> *"You noticed that your skates slipped more easily on ice. That's because ice provides less grip. Scientists call this interaction between surfaces **friction**."*

### 🏆 Rewards
- XP and levelling system
- Star ratings (1–3 stars per mission)
- 10 achievement badges
- 5 science discovery cards
- Coin system for future accessories

## 🕹️ Controls

| Key | Action |
|-----|--------|
| W / ↑ | Skate forward |
| S / ↓ | Brake |
| A / ← | Steer left |
| D / → | Steer right |
| Space | Jump |
| P | Pause |
| R | Respawn |

**Mobile:** On-screen joystick + jump button

## 🚀 Running the App

```bash
cd prism/frontend
npm install
npm run dev
```

Then open **http://localhost:5173** in your browser.

## 🏗️ Build for Production

```bash
cd prism/frontend
npm run build
```

Outputs to `prism/frontend/dist/`.

## 🧱 Architecture

```
prism/frontend/src/
├── App.jsx              # Main app shell, navigation
├── main.jsx             # React entry point
├── index.css            # Global styles & design tokens
├── physics.js           # Skating physics engine (friction, momentum, gravity)
├── missions.js          # Mission definitions, achievements, discoveries
├── storage.js           # Progress persistence (localStorage)
├── utils.js             # Helper utilities
└── screens/
    ├── HomeScreen.jsx        # Home dashboard
    ├── ExploreScreen.jsx     # World selection
    ├── AchievementsScreen.jsx # Badges & discoveries
    ├── ProgressScreen.jsx    # Mission progress tracker
    ├── SettingsScreen.jsx    # Settings & reset
    └── SkatingWorld.jsx      # Full 3D game (Three.js/R3F)
```

## 🔬 Physics Model

The physics engine simulates:
- **Surface friction coefficients**: ice (0.08), wood (0.60), concrete (0.85), grass (0.95)
- **Momentum**: speed × mass requires braking force × time to stop
- **Gravity**: 9.81 m/s² pulls skater down slopes
- **Air resistance**: quadratic drag reduces top speed
- **Collision**: obstacle bounce with restitution

---

*Science Adventure — Part of the PRISM Project*  
*Teaching science through play, not through definitions.*
