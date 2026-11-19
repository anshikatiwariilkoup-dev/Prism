import { useRef, useState, useEffect, useCallback, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sky, Stars as DreiStars, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import {
  updatePhysics, createPhysicsState, checkCollision,
  SURFACES
} from '../physics.js'
import {
  SKATING_MISSIONS, ACHIEVEMENTS, DISCOVERIES
} from '../missions.js'
import {
  addXP, addDiscovery, completeMission, unlockAchievement
} from '../storage.js'

// ─────────────────────────────────────────────────────────────
// WORLD MAP  (surface zones + obstacles)
// ─────────────────────────────────────────────────────────────
const SURFACE_MAP = [
  // Central concrete plaza
  { surface: 'concrete', xMin: -15, xMax: 15, zMin: -15, zMax: 15 },
  // Ice patch north
  { surface: 'ice', xMin: -12, xMax: 12, zMin: 15, zMax: 40 },
  // Grass east
  { surface: 'grass', xMin: 15, xMax: 50, zMin: -20, zMax: 20 },
  // Wood west
  { surface: 'wood', xMin: -50, xMax: -15, zMin: -20, zMax: 20 },
  // Ramp leading south-east
  { surface: 'ramp', type: 'slope', xMin: 10, xMax: 30, zMin: -40, zMax: -15, heightStart: 0, heightEnd: 8 },
  // Downhill zone south
  { surface: 'concrete', type: 'slope', xMin: -10, xMax: 10, zMin: -60, zMax: -15, heightStart: 15, heightEnd: 0 },
]

const OBSTACLES = [
  { x: 5, z: 5, radius: 1.2, type: 'cone', color: '#FF6584' },
  { x: -6, z: 8, radius: 1.2, type: 'cone', color: '#FFD93D' },
  { x: 0, z: -10, radius: 1.5, type: 'barrel', color: '#6C63FF' },
  { x: 20, z: 5, radius: 1.0, type: 'cone', color: '#43E97B' },
  { x: -25, z: -5, radius: 1.0, type: 'cone', color: '#FF6584' },
  { x: 3, z: 25, radius: 1.2, type: 'cone', color: '#4FACFE' },
  { x: -4, z: 30, radius: 1.2, type: 'cone', color: '#FFD93D' },
]

// ─────────────────────────────────────────────────────────────
// 3-D SKATER CHARACTER
// ─────────────────────────────────────────────────────────────
function Skater({ physState, speed }) {
  const groupRef = useRef()
  const bodyRef = useRef()
  const leftLegRef = useRef()
  const rightLegRef = useRef()
  const leftArmRef = useRef()
  const rightArmRef = useRef()
  const t = useRef(0)

  useFrame((_, delta) => {
    if (!groupRef.current) return
    t.current += delta * Math.min(speed * 0.8, 6)

    // Leg swing animation based on speed
    const swing = Math.sin(t.current) * 0.4 * Math.min(speed / 5, 1)
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.5
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.5

    // Lean into turns
    if (groupRef.current) groupRef.current.rotation.z = physState.tilt || 0

    // Body bobbing
    if (bodyRef.current) {
      bodyRef.current.position.y = Math.abs(Math.sin(t.current)) * 0.04 * Math.min(speed / 5, 1)
    }
  })

  const helmetColor = '#6C63FF'
  const suitColor = '#1E1E35'
  const skinColor = '#FFCBA4'

  return (
    <group ref={groupRef}>
      {/* Helmet */}
      <mesh position={[0, 1.78, 0]} castShadow>
        <sphereGeometry args={[0.22, 10, 8]} />
        <meshLambertMaterial color={helmetColor} />
      </mesh>
      {/* Visor */}
      <mesh position={[0, 1.73, 0.18]} castShadow>
        <boxGeometry args={[0.3, 0.1, 0.05]} />
        <meshLambertMaterial color="#87CEEB" transparent opacity={0.6} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.58, 0]} castShadow>
        <sphereGeometry args={[0.18, 8, 6]} />
        <meshLambertMaterial color={skinColor} />
      </mesh>
      {/* Body */}
      <group ref={bodyRef}>
        <mesh position={[0, 1.2, 0]} castShadow>
          <boxGeometry args={[0.38, 0.5, 0.22]} />
          <meshLambertMaterial color={suitColor} />
        </mesh>
        {/* Left arm */}
        <group ref={leftArmRef} position={[0.26, 1.28, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.1, 0.38, 0.1]} />
            <meshLambertMaterial color={helmetColor} />
          </mesh>
        </group>
        {/* Right arm */}
        <group ref={rightArmRef} position={[-0.26, 1.28, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.1, 0.38, 0.1]} />
            <meshLambertMaterial color={helmetColor} />
          </mesh>
        </group>
      </group>
      {/* Hips */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <boxGeometry args={[0.36, 0.2, 0.2]} />
        <meshLambertMaterial color="#2A2A4A" />
      </mesh>
      {/* Left leg */}
      <group ref={leftLegRef} position={[0.14, 0.8, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.14, 0.44, 0.14]} />
          <meshLambertMaterial color="#2A2A4A" />
        </mesh>
        {/* Left skate */}
        <mesh position={[0, -0.5, 0.06]} castShadow>
          <boxGeometry args={[0.14, 0.1, 0.32]} />
          <meshLambertMaterial color="#999" />
        </mesh>
        {/* Blade */}
        <mesh position={[0, -0.56, 0.06]}>
          <boxGeometry args={[0.02, 0.04, 0.3]} />
          <meshLambertMaterial color="silver" />
        </mesh>
      </group>
      {/* Right leg */}
      <group ref={rightLegRef} position={[-0.14, 0.8, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.14, 0.44, 0.14]} />
          <meshLambertMaterial color="#2A2A4A" />
        </mesh>
        {/* Right skate */}
        <mesh position={[0, -0.5, 0.06]} castShadow>
          <boxGeometry args={[0.14, 0.1, 0.32]} />
          <meshLambertMaterial color="#999" />
        </mesh>
        {/* Blade */}
        <mesh position={[0, -0.56, 0.06]}>
          <boxGeometry args={[0.02, 0.04, 0.3]} />
          <meshLambertMaterial color="silver" />
        </mesh>
      </group>
    </group>
  )
}

// ─────────────────────────────────────────────────────────────
// SKATE PARK GROUND
// ─────────────────────────────────────────────────────────────
function SkatePark() {
  return (
    <group>
      {/* Main concrete plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshLambertMaterial color="#8B9099" />
      </mesh>

      {/* Grid lines on concrete */}
      {[-12, -6, 0, 6, 12].map(v => (
        <group key={v}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[v, 0.01, 0]}>
            <planeGeometry args={[0.08, 30]} />
            <meshLambertMaterial color="#7A8088" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, v]}>
            <planeGeometry args={[30, 0.08]} />
            <meshLambertMaterial color="#7A8088" />
          </mesh>
        </group>
      ))}

      {/* Ice patch - north */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 27]} receiveShadow>
        <planeGeometry args={[24, 25]} />
        <meshLambertMaterial color="#A8D8EA" transparent opacity={0.9} />
      </mesh>
      {/* Ice shimmer overlay */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 27]}>
        <planeGeometry args={[24, 25]} />
        <meshLambertMaterial color="white" transparent opacity={0.15} />
      </mesh>
      {/* Ice label ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 27]}>
        <ringGeometry args={[9.5, 10, 32]} />
        <meshLambertMaterial color="#87CEEB" transparent opacity={0.4} />
      </mesh>

      {/* Grass - east */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[32, 0, 0]} receiveShadow>
        <planeGeometry args={[35, 40]} />
        <meshLambertMaterial color="#56AB2F" />
      </mesh>
      {/* Grass texture bumps */}
      {Array.from({ length: 20 }, (_, i) => (
        <mesh key={i}
          rotation={[-Math.PI / 2, 0, Math.random() * Math.PI]}
          position={[20 + Math.random() * 20, 0.01, -18 + Math.random() * 36]}
        >
          <planeGeometry args={[0.5 + Math.random(), 0.3]} />
          <meshLambertMaterial color="#4a9a26" />
        </mesh>
      ))}

      {/* Wood platform - west */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-32, 0, 0]} receiveShadow>
        <planeGeometry args={[35, 40]} />
        <meshLambertMaterial color="#C8864E" />
      </mesh>
      {/* Wood planks */}
      {[-30, -26, -22, -18, -14].map(x => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, 0]}>
          <planeGeometry args={[0.1, 40]} />
          <meshLambertMaterial color="#B07840" />
        </mesh>
      ))}

      {/* Downhill slope - south */}
      <mesh
        rotation={[-Math.PI / 2 + 0.22, 0, 0]}
        position={[0, 7, -40]}
        receiveShadow
      >
        <planeGeometry args={[20, 50]} />
        <meshLambertMaterial color="#8B9099" />
      </mesh>

      {/* Ramp - SE corner */}
      <mesh
        rotation={[-Math.PI / 2 + 0.4, 0, 0]}
        position={[20, 2, -28]}
        receiveShadow
      >
        <planeGeometry args={[20, 25]} />
        <meshLambertMaterial color="#6B7280" />
      </mesh>

      {/* Far ground (sky-box filler) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshLambertMaterial color="#2D4A1E" />
      </mesh>

      {/* Boundary walls (invisible physics, visual hint) */}
      {[
        [0, 1, -65, 120, 2, 0.5],
        [0, 1, 65, 120, 2, 0.5],
        [-65, 1, 0, 0.5, 2, 130],
        [65, 1, 0, 0.5, 2, 130],
      ].map(([x, y, z, w, h, d], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[w, h, d]} />
          <meshLambertMaterial color="#1a1a2e" transparent opacity={0.3} />
        </mesh>
      ))}

      {/* Quarter-pipe ramp */}
      <QuarterPipe position={[-12, 0, -14]} />
      <QuarterPipe position={[12, 0, -14]} rotation={[0, Math.PI, 0]} />

      {/* Benches */}
      <Bench position={[6, 0, 13]} />
      <Bench position={[-6, 0, 13]} />

      {/* Trees on grass */}
      <Tree position={[20, 0, 15]} />
      <Tree position={[35, 0, -10]} />
      <Tree position={[42, 0, 10]} />

      {/* Lamp posts */}
      <Lamp position={[14, 0, 14]} />
      <Lamp position={[-14, 0, 14]} />
      <Lamp position={[14, 0, -14]} />
    </group>
  )
}

function QuarterPipe({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[6, 3, 0.4]} />
        <meshLambertMaterial color="#5a6372" />
      </mesh>
      <mesh position={[0, 0, 1.5]} castShadow receiveShadow>
        <boxGeometry args={[6, 0.4, 3]} />
        <meshLambertMaterial color="#5a6372" />
      </mesh>
    </group>
  )
}

function Bench({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[2, 0.1, 0.5]} />
        <meshLambertMaterial color="#8B6914" />
      </mesh>
      {[-0.8, 0.8].map(x => (
        <mesh key={x} position={[x, 0.25, 0]} castShadow>
          <boxGeometry args={[0.1, 0.5, 0.5]} />
          <meshLambertMaterial color="#6B4F14" />
        </mesh>
      ))}
    </group>
  )
}

function Tree({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 2, 6]} />
        <meshLambertMaterial color="#5D4037" />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow>
        <coneGeometry args={[1.2, 2.5, 7]} />
        <meshLambertMaterial color="#2E7D32" />
      </mesh>
      <mesh position={[0, 3.8, 0]} castShadow>
        <coneGeometry args={[0.8, 1.8, 7]} />
        <meshLambertMaterial color="#388E3C" />
      </mesh>
    </group>
  )
}

function Lamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 5, 6]} />
        <meshLambertMaterial color="#444" />
      </mesh>
      <mesh position={[0, 5.2, 0]}>
        <sphereGeometry args={[0.25, 8, 6]} />
        <meshLambertMaterial color="#FFD93D" emissive="#FFD93D" emissiveIntensity={0.8} />
      </mesh>
      <pointLight position={[0, 5.2, 0]} intensity={0.8} distance={12} color="#fff8dc" />
    </group>
  )
}

// Obstacle objects
function Obstacles() {
  return (
    <group>
      {OBSTACLES.map((obs, i) => (
        <group key={i} position={[obs.x, 0, obs.z]}>
          {obs.type === 'cone' ? (
            <>
              <mesh position={[0, 0.5, 0]} castShadow>
                <coneGeometry args={[obs.radius * 0.5, 1, 8]} />
                <meshLambertMaterial color={obs.color} />
              </mesh>
              <mesh position={[0, 0.05, 0]}>
                <cylinderGeometry args={[obs.radius * 0.65, obs.radius * 0.65, 0.1, 8]} />
                <meshLambertMaterial color="white" />
              </mesh>
            </>
          ) : (
            <mesh position={[0, 0.6, 0]} castShadow>
              <cylinderGeometry args={[0.5, 0.5, 1.2, 10]} />
              <meshLambertMaterial color={obs.color} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

// Surface labels floating above zones
function SurfaceLabel({ position, text, color }) {
  return null // Three.js Html text skipped for performance – shown in HUD instead
}

// ─────────────────────────────────────────────────────────────
// MISSION GOAL MARKER
// ─────────────────────────────────────────────────────────────
function GoalMarker({ position, radius = 3 }) {
  const ringRef = useRef()
  const beamRef = useRef()
  useFrame((state) => {
    if (ringRef.current) ringRef.current.rotation.y += 0.02
    if (beamRef.current) {
      beamRef.current.position.y = 2 + Math.sin(state.clock.elapsedTime * 2) * 0.3
    }
  })
  return (
    <group position={[position.x, 0, position.z]}>
      {/* Ground ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[radius - 0.3, radius, 32]} />
        <meshLambertMaterial color="#FFD93D" transparent opacity={0.7} />
      </mesh>
      {/* Rotating ring */}
      <group ref={ringRef} position={[0, 0.5, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius * 0.6, 0.12, 8, 32]} />
          <meshLambertMaterial color="#FFD93D" emissive="#FFD93D" emissiveIntensity={0.5} />
        </mesh>
      </group>
      {/* Star */}
      <group ref={beamRef}>
        <mesh position={[0, 2, 0]}>
          <octahedronGeometry args={[0.5]} />
          <meshLambertMaterial color="#FFD93D" emissive="#FFD93D" emissiveIntensity={0.8} />
        </mesh>
      </group>
      <pointLight position={[0, 1, 0]} intensity={1} distance={8} color="#FFD93D" />
    </group>
  )
}

// Rolling ball for mission 2
function RollingBall({ position, visible }) {
  const ref = useRef()
  useFrame((_, dt) => {
    if (ref.current && visible) {
      ref.current.rotation.x += dt * 2
    }
  })
  if (!visible) return null
  return (
    <group position={[position.x, 0.6, position.z]}>
      <mesh ref={ref} castShadow>
        <sphereGeometry args={[0.6, 12, 10]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
      {/* Patches */}
      {[0, 1, 2, 3, 4].map(i => (
        <mesh key={i}
          position={[
            Math.sin(i * 1.26) * 0.55,
            Math.cos(i * 1.26) * 0.55,
            0
          ]}
        >
          <circleGeometry args={[0.15, 6]} />
          <meshLambertMaterial color="#222" />
        </mesh>
      ))}
    </group>
  )
}

// ─────────────────────────────────────────────────────────────
// CAMERA CONTROLLER (third-person follow)
// ─────────────────────────────────────────────────────────────
function CameraController({ physState }) {
  const { camera } = useThree()
  const target = useRef(new THREE.Vector3())
  const camPos = useRef(new THREE.Vector3())

  useFrame(() => {
    const { position, rotation } = physState
    // Target = skater's head
    target.current.set(position.x, position.y + 1, position.z)

    // Camera behind + above skater
    const dist = 8, height = 5
    const desiredX = position.x - Math.sin(rotation) * dist
    const desiredZ = position.z - Math.cos(rotation) * dist
    const desiredY = position.y + height

    camPos.current.lerp(
      new THREE.Vector3(desiredX, desiredY, desiredZ),
      0.08
    )
    camera.position.copy(camPos.current)
    camera.lookAt(target.current)
  })

  return null
}

// ─────────────────────────────────────────────────────────────
// PHYSICS CONTROLLER (keyboard + touch)
// ─────────────────────────────────────────────────────────────
function PhysicsController({ inputRef, physRef, onStateChange }) {
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const input = inputRef.current
    const nextState = updatePhysics(physRef.current, input, dt, SURFACE_MAP)

    // Collision with obstacles
    const col = checkCollision(nextState.position, OBSTACLES)
    if (col.hit) {
      nextState.position.x += col.normal.x * 0.5
      nextState.position.z += col.normal.z * 0.5
      nextState.speed *= 0.4
    }

    physRef.current = nextState
    onStateChange({ ...nextState })
  })
  return null
}

// Skater mesh positioned at physics state
function SkaterMesh({ physState }) {
  const groupRef = useRef()

  useFrame(() => {
    if (!groupRef.current) return
    groupRef.current.position.set(
      physState.position.x,
      physState.position.y,
      physState.position.z
    )
    groupRef.current.rotation.y = physState.rotation + Math.PI
  })

  return (
    <group ref={groupRef}>
      <Skater physState={physState} speed={physState.speed} />
    </group>
  )
}

// ─────────────────────────────────────────────────────────────
// DISCOVERY POPUP OVERLAY
// ─────────────────────────────────────────────────────────────
function DiscoveryPopup({ discovery, onContinue }) {
  return (
    <div className="overlay">
      <div className="discovery-popup">
        <div style={{ fontSize: '3.5rem', marginBottom: 12, animation: 'bounce 1s ease-in-out infinite' }}>
          {discovery.emoji}
        </div>
        <div style={{
          fontFamily: "'Fredoka One', cursive",
          fontSize: '1.3rem',
          marginBottom: 14,
          background: 'linear-gradient(135deg, #FFD93D, #FF6584)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          {discovery.title}
        </div>
        <p style={{
          color: 'var(--text-muted)',
          fontSize: '0.95rem',
          lineHeight: 1.65,
          marginBottom: 20,
        }}>
          {discovery.text.split('**').map((part, i) =>
            i % 2 === 1
              ? <strong key={i} style={{ color: 'var(--accent2)' }}>{part}</strong>
              : part
          )}
        </p>
        <div style={{
          background: 'rgba(108,99,255,0.15)',
          border: '1px solid rgba(108,99,255,0.3)',
          borderRadius: 12,
          padding: '10px 16px',
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <span style={{ fontSize: '1.2rem' }}>🔬</span>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>
            Science word: <span style={{ color: 'var(--accent2)' }}>{discovery.keyword}</span>
          </span>
        </div>
        <button className="btn btn-primary w-full btn-lg" onClick={onContinue}>
          Awesome! Continue ✨
        </button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MISSION SUCCESS / FAILURE OVERLAYS
// ─────────────────────────────────────────────────────────────
function MissionResult({ result, mission, onRetry, onContinue }) {
  const success = result.success
  return (
    <div className="overlay">
      <div className="discovery-popup" style={{ maxWidth: 380 }}>
        <div style={{ fontSize: '3rem', marginBottom: 10 }}>
          {success ? '🎉' : '😅'}
        </div>
        <div style={{
          fontFamily: "'Fredoka One', cursive",
          fontSize: '1.4rem',
          marginBottom: 8,
          color: success ? 'var(--accent)' : 'var(--secondary)',
        }}>
          {success ? 'You did it!' : 'So close!'}
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
          {success
            ? result.message || 'Great skating! Keep going!'
            : result.message || 'Give it another try — you can do it!'}
        </p>
        {success && result.stars && (
          <div style={{ fontSize: '2rem', marginBottom: 16 }}>
            {'⭐'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)}
          </div>
        )}
        {success && result.xp && (
          <div style={{
            background: 'rgba(67,233,123,0.1)',
            border: '1px solid rgba(67,233,123,0.3)',
            borderRadius: 10, padding: '8px 14px',
            marginBottom: 16, fontSize: '0.85rem',
            fontWeight: 700, color: 'var(--accent)',
          }}>
            +{result.xp} XP earned!
          </div>
        )}
        <div style={{ display: 'flex', gap: 10 }}>
          {!success && <button className="btn btn-primary w-full" onClick={onRetry}>Try Again 💪</button>}
          <button className="btn btn-secondary w-full" onClick={onContinue}>
            {success ? 'Continue 🚀' : 'Back to Skate Park'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MISSION SELECTOR PANEL
// ─────────────────────────────────────────────────────────────
function MissionPanel({ missions, progress, onSelectMission, onClose }) {
  const missionProgress = progress.missions?.skating || {}
  return (
    <div className="overlay">
      <div style={{
        background: 'var(--card)',
        border: '1px solid rgba(108,99,255,0.3)',
        borderRadius: 24,
        padding: '28px 20px',
        maxWidth: 440,
        width: '95%',
        maxHeight: '85vh',
        overflowY: 'auto',
        animation: 'slideUp 0.4s cubic-bezier(0.34,1.56,0.64,1)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{
            fontFamily: "'Fredoka One', cursive",
            fontSize: '1.5rem',
            background: 'linear-gradient(135deg, #6C63FF, #43E97B)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            🎯 Missions
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>✕ Close</button>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 18 }}>
          Complete missions to discover the science behind skating!
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {missions.map((m, i) => {
            const done = missionProgress[m.id]
            return (
              <div key={m.id} style={{
                background: done?.completed
                  ? `linear-gradient(135deg, ${m.color}20, ${m.color}08)`
                  : 'var(--card2)',
                border: `1px solid ${done?.completed ? m.color + '50' : 'var(--border)'}`,
                borderRadius: 16,
                padding: '14px 16px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onClick={() => onSelectMission(m)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{
                    width: 44, height: 44,
                    background: `${m.color}25`,
                    border: `2px solid ${m.color}`,
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.3rem', flexShrink: 0,
                  }}>
                    {m.emoji}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', marginBottom: 3 }}>{m.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{m.description}</div>
                    {done?.completed && (
                      <div style={{ marginTop: 6, fontSize: '1rem' }}>
                        {'⭐'.repeat(done.stars)}{'☆'.repeat(3 - done.stars)}
                      </div>
                    )}
                  </div>
                  <div style={{
                    flexShrink: 0,
                    background: done?.completed ? m.color : 'var(--primary)',
                    color: 'white',
                    padding: '4px 10px',
                    borderRadius: 8,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    alignSelf: 'center',
                  }}>
                    {done?.completed ? 'Replay' : 'Start'}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MOBILE JOYSTICK
// ─────────────────────────────────────────────────────────────
function MobileControls({ onInput }) {
  const joystickRef = useRef(null)
  const touchIdRef = useRef(null)
  const centerRef = useRef({ x: 0, y: 0 })

  const handleTouchStart = (e) => {
    const touch = e.touches[0]
    touchIdRef.current = touch.identifier
    const rect = joystickRef.current.getBoundingClientRect()
    centerRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    e.preventDefault()
  }

  const handleTouchMove = (e) => {
    for (let i = 0; i < e.touches.length; i++) {
      if (e.touches[i].identifier === touchIdRef.current) {
        const dx = e.touches[i].clientX - centerRef.current.x
        const dy = e.touches[i].clientY - centerRef.current.y
        const max = 40
        const nx = Math.max(-1, Math.min(1, dx / max))
        const ny = Math.max(-1, Math.min(1, dy / max))
        onInput({ steer: nx, forward: ny < -0.3, backward: ny > 0.3 })
        e.preventDefault()
        return
      }
    }
  }

  const handleTouchEnd = () => {
    onInput({ steer: 0, forward: false, backward: false })
  }

  return (
    <div style={{ position: 'absolute', bottom: 80, left: 20, zIndex: 20 }}>
      {/* Joystick base */}
      <div
        ref={joystickRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          width: 100, height: 100,
          background: 'rgba(255,255,255,0.1)',
          border: '2px solid rgba(255,255,255,0.2)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          touchAction: 'none',
        }}
      >
        <div style={{
          width: 44, height: 44,
          background: 'rgba(108,99,255,0.7)',
          borderRadius: '50%',
          border: '2px solid rgba(108,99,255,0.9)',
        }} />
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// PAUSE MENU
// ─────────────────────────────────────────────────────────────
function PauseMenu({ onResume, onExit }) {
  return (
    <div className="overlay">
      <div className="discovery-popup" style={{ maxWidth: 320 }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>⏸️</div>
        <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: '1.6rem', marginBottom: 20 }}>Paused</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="btn btn-primary btn-lg" onClick={onResume}>▶ Resume</button>
          <button className="btn btn-secondary" onClick={onExit}>🏠 Exit to Home</button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MISSION BRIEFING
// ─────────────────────────────────────────────────────────────
function MissionBriefing({ mission, onStart, onCancel }) {
  return (
    <div className="overlay">
      <div className="discovery-popup" style={{ maxWidth: 400 }}>
        <div style={{ fontSize: '3rem', marginBottom: 10 }}>{mission.emoji}</div>
        <div style={{
          fontFamily: "'Fredoka One', cursive",
          fontSize: '1.4rem',
          marginBottom: 8,
          color: mission.color,
        }}>
          {mission.title}
        </div>
        <p style={{ color: 'var(--text)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 12 }}>
          {mission.objective}
        </p>
        <div style={{
          background: 'rgba(255,217,61,0.1)',
          border: '1px solid rgba(255,217,61,0.3)',
          borderRadius: 12, padding: '10px 14px',
          marginBottom: 20, fontSize: '0.85rem',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span>💡</span>
          <span style={{ color: 'var(--text-muted)' }}>{mission.hint}</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary w-full btn-lg" onClick={onStart}>Let's Go! 🚀</button>
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MAIN SKATING WORLD COMPONENT
// ─────────────────────────────────────────────────────────────
export default function SkatingWorld({ progress, updateProgress, onExit }) {
  const [gameMode, setGameMode] = useState('freeplay') // freeplay | mission
  const [activeMission, setActiveMission] = useState(null)
  const [missionPhase, setMissionPhase] = useState('briefing') // briefing|playing|result
  const [missionResult, setMissionResult] = useState(null)
  const [showMissionPanel, setShowMissionPanel] = useState(false)
  const [showPause, setShowPause] = useState(false)
  const [showDiscovery, setShowDiscovery] = useState(null)
  const [paused, setPaused] = useState(false)
  const [physState, setPhysState] = useState(() => createPhysicsState())
  const [missionTimer, setMissionTimer] = useState(0)
  const [isMobile] = useState(() => 'ontouchstart' in window)

  const physRef = useRef(createPhysicsState())
  const inputRef = useRef({ forward: false, backward: false, steer: 0, jump: false })
  const keysRef = useRef(new Set())
  const timerRef = useRef(null)
  const retryCountRef = useRef(0)

  // ── Keyboard input ──────────────────────────────
  useEffect(() => {
    const onDown = (e) => {
      keysRef.current.add(e.code)
      if (e.code === 'KeyP') togglePause()
      if (e.code === 'KeyR') respawn()
    }
    const onUp = (e) => keysRef.current.delete(e.code)
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => { window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp) }
  }, [])

  // Poll keys every frame
  useEffect(() => {
    let raf
    const poll = () => {
      const k = keysRef.current
      inputRef.current = {
        forward:  k.has('ArrowUp')   || k.has('KeyW'),
        backward: k.has('ArrowDown') || k.has('KeyS'),
        steer:   (k.has('ArrowRight') || k.has('KeyD') ? 1 : 0)
                -(k.has('ArrowLeft')  || k.has('KeyA') ? 1 : 0),
        jump:    k.has('Space'),
      }
      raf = requestAnimationFrame(poll)
    }
    raf = requestAnimationFrame(poll)
    return () => cancelAnimationFrame(raf)
  }, [])

  // ── Mission timer ───────────────────────────────
  useEffect(() => {
    if (gameMode === 'mission' && missionPhase === 'playing' && !paused) {
      timerRef.current = setInterval(() => {
        setMissionTimer(t => {
          const next = t - 1
          if (next <= 0) { failMission('Time\'s up! Try again!'); return 0 }
          return next
        })
      }, 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [gameMode, missionPhase, paused, activeMission])

  // ── Track position for mission goal ────────────
  useEffect(() => {
    if (gameMode !== 'mission' || missionPhase !== 'playing' || !activeMission) return
    const interval = setInterval(() => {
      const pos = physRef.current.position
      const goal = activeMission.setup.goalPos
      const dist = Math.sqrt(
        (pos.x - goal.x) ** 2 + (pos.z - goal.z) ** 2
      )
      if (dist < activeMission.setup.goalRadius) {
        clearInterval(interval)
        succeedMission()
      }
    }, 200)
    return () => clearInterval(interval)
  }, [gameMode, missionPhase, activeMission])

  // ── First visit achievement ─────────────────────
  useEffect(() => {
    if (!progress.achievements?.includes('first_skate')) {
      updateProgress(p => unlockAchievement(addXP(p, 20), 'first_skate'))
    }
  }, [])

  const togglePause = useCallback(() => {
    if (gameMode === 'mission' && missionPhase === 'playing') {
      setPaused(p => !p)
      setShowPause(p => !p)
    }
  }, [gameMode, missionPhase])

  const respawn = useCallback(() => {
    const startPos = activeMission?.setup.startPos || { x: 0, y: 0.5, z: 0 }
    const newState = createPhysicsState()
    newState.position = { ...startPos }
    physRef.current = newState
    setPhysState({ ...newState })
  }, [activeMission])

  const handleMobileInput = useCallback((inp) => {
    inputRef.current = { ...inputRef.current, ...inp }
  }, [])

  const startMission = useCallback((mission) => {
    setActiveMission(mission)
    setGameMode('mission')
    setMissionPhase('briefing')
    setShowMissionPanel(false)
    setMissionResult(null)
  }, [])

  const launchMission = useCallback(() => {
    if (!activeMission) return
    setMissionPhase('playing')
    setMissionTimer(activeMission.setup.timeLimit)
    // Teleport skater to start
    const sp = activeMission.setup.startPos
    const s = createPhysicsState()
    s.position = { ...sp }
    physRef.current = s
    setPhysState({ ...s })
  }, [activeMission])

  const succeedMission = useCallback(() => {
    if (!activeMission) return
    const timeLeft = missionTimer
    const totalTime = activeMission.setup.timeLimit
    // Calculate stars based on time and mission
    let stars = 1
    if (timeLeft > totalTime * 0.6) stars = 3
    else if (timeLeft > totalTime * 0.3) stars = 2

    const xpGained = stars * 25
    const result = { success: true, stars, xp: xpGained, message: 'You made it! Amazing skating! 🎉' }
    setMissionResult(result)
    setMissionPhase('result')
    clearInterval(timerRef.current)

    // Update progress
    updateProgress(p => {
      let np = completeMission(p, 'skating', activeMission.id, stars)
      np = addXP(np, xpGained)
      np = addDiscovery(np, activeMission.discovery.id)
      np = unlockAchievement(np, 'discoverer')
      // Check mission-specific achievements
      if (activeMission.id === 'slippery_surprise') np = unlockAchievement(np, 'ice_crosser')
      if (activeMission.id === 'stop_before_ball') np = unlockAchievement(np, 'full_stop')
      if (activeMission.id === 'changing_track') np = unlockAchievement(np, 'surface_master')
      if (activeMission.id === 'downhill_challenge') np = unlockAchievement(np, 'hill_conqueror')
      if (activeMission.id === 'design_route') np = unlockAchievement(np, 'route_designer')
      // Check all missions done
      const missions = np.missions?.skating || {}
      if (Object.keys(missions).length >= 5) np = unlockAchievement(np, 'all_missions')
      return np
    })
  }, [activeMission, missionTimer, updateProgress])

  const failMission = useCallback((msg = 'Try again!') => {
    setMissionResult({ success: false, message: msg })
    setMissionPhase('result')
    clearInterval(timerRef.current)
    retryCountRef.current += 1
    if (retryCountRef.current >= 3) {
      updateProgress(p => unlockAchievement(p, 'persistent'))
    }
  }, [updateProgress])

  const retryMission = useCallback(() => {
    setMissionResult(null)
    launchMission()
  }, [launchMission])

  const exitMission = useCallback(() => {
    setGameMode('freeplay')
    setActiveMission(null)
    setMissionPhase('briefing')
    setMissionResult(null)
    clearInterval(timerRef.current)
    // Show discovery popup after success
    if (missionResult?.success && activeMission?.discovery) {
      setTimeout(() => setShowDiscovery(activeMission.discovery), 300)
    }
  }, [missionResult, activeMission])

  // Surface indicator for HUD
  const currentSurface = SURFACES[physState.surface] || SURFACES.concrete
  const surfaceEmoji = {
    concrete: '🛣️', ice: '🧊', grass: '🌿', wood: '🪵', ramp: '🛹',
  }[physState.surface] || '🛣️'

  const speedKmh = Math.round(physState.speed * 3.6)

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', background: '#0a0a1a' }}>
      {/* ── 3D Canvas ── */}
      <Canvas
        shadows
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <PerspectiveCamera makeDefault fov={75} near={0.1} far={500} />

        {/* Lighting */}
        <ambientLight intensity={0.6} color="#ffffff" />
        <directionalLight
          position={[20, 40, 10]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-far={150}
          shadow-camera-left={-80}
          shadow-camera-right={80}
          shadow-camera-top={80}
          shadow-camera-bottom={-80}
          color="#fff8dc"
        />
        <hemisphereLight args={['#87CEEB', '#2D4A1E', 0.4]} />
        <fog attach="fog" args={['#0a0a1a', 80, 200]} />

        {/* Sky */}
        <Sky sunPosition={[20, 40, 10]} turbidity={4} rayleigh={0.5} />
        <DreiStars radius={100} depth={30} count={800} factor={4} fade />

        {/* World */}
        <SkatePark />
        <Obstacles />

        {/* Goal marker (mission mode) */}
        {gameMode === 'mission' && missionPhase === 'playing' && activeMission && (
          <GoalMarker position={activeMission.setup.goalPos} radius={activeMission.setup.goalRadius} />
        )}

        {/* Rolling ball (mission 2) */}
        <RollingBall
          position={{ x: 0, y: 0, z: 15 }}
          visible={gameMode === 'mission' && missionPhase === 'playing' && activeMission?.id === 'stop_before_ball'}
        />

        {/* Skater */}
        <SkaterMesh physState={physState} />

        {/* Camera */}
        <CameraController physState={physState} />

        {/* Physics */}
        {!paused && (
          <PhysicsController
            inputRef={inputRef}
            physRef={physRef}
            onStateChange={setPhysState}
          />
        )}
      </Canvas>

      {/* ── HUD ── */}
      <div className="game-hud" style={{ pointerEvents: 'none' }}>
        {/* Left: Speed + Surface */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, pointerEvents: 'auto' }}>
          <div className="hud-pill" style={{ color: '#43E97B' }}>
            💨 {speedKmh} km/h
          </div>
          <div className="hud-pill" style={{ color: currentSurface.grip === 'very low' ? '#4FACFE' : 'var(--text)' }}>
            {surfaceEmoji} {currentSurface.name}
          </div>
        </div>

        {/* Right: mode label + buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end', pointerEvents: 'auto' }}>
          {gameMode === 'mission' && missionPhase === 'playing' && activeMission && (
            <>
              <div className="hud-pill" style={{ color: activeMission.color }}>
                {activeMission.emoji} {activeMission.title}
              </div>
              <div className="hud-pill" style={{
                color: missionTimer < 15 ? 'var(--secondary)' : 'var(--accent2)',
                animation: missionTimer < 10 ? 'pulse 0.5s ease-in-out infinite' : 'none',
              }}>
                ⏱ {Math.floor(missionTimer / 60)}:{String(missionTimer % 60).padStart(2, '0')}
              </div>
            </>
          )}
          {gameMode === 'freeplay' && (
            <div className="hud-pill" style={{ color: 'var(--primary)' }}>
              🛹 Free Play
            </div>
          )}
        </div>
      </div>

      {/* Bottom controls bar */}
      <div style={{
        position: 'absolute',
        bottom: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: 10,
        zIndex: 20,
        pointerEvents: 'auto',
      }}>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => setShowMissionPanel(true)}
          style={{ background: 'rgba(30,30,53,0.9)', backdropFilter: 'blur(10px)' }}
        >
          🎯 Missions
        </button>
        <button
          className="btn btn-secondary btn-sm"
          onClick={respawn}
          style={{ background: 'rgba(30,30,53,0.9)', backdropFilter: 'blur(10px)' }}
        >
          ↩ Respawn
        </button>
        {gameMode === 'mission' && missionPhase === 'playing' && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={togglePause}
            style={{ background: 'rgba(30,30,53,0.9)', backdropFilter: 'blur(10px)' }}
          >
            ⏸ Pause
          </button>
        )}
        <button
          className="btn btn-secondary btn-sm"
          onClick={onExit}
          style={{ background: 'rgba(30,30,53,0.9)', backdropFilter: 'blur(10px)' }}
        >
          🏠 Exit
        </button>
      </div>

      {/* Mobile joystick */}
      {isMobile && !showMissionPanel && !showPause && !showDiscovery && missionPhase !== 'briefing' && missionPhase !== 'result' && (
        <MobileControls onInput={handleMobileInput} />
      )}

      {/* Mobile jump button */}
      {isMobile && missionPhase === 'playing' && (
        <div style={{ position: 'absolute', bottom: 100, right: 20, zIndex: 20 }}>
          <button
            className="btn btn-secondary"
            style={{
              width: 64, height: 64, borderRadius: '50%', padding: 0,
              background: 'rgba(108,99,255,0.7)',
              border: '2px solid rgba(108,99,255,0.9)',
              fontSize: '1.3rem',
            }}
            onTouchStart={() => { inputRef.current.jump = true }}
            onTouchEnd={() => { inputRef.current.jump = false }}
          >
            ⬆
          </button>
        </div>
      )}

      {/* Controls hint (first time) */}
      {!isMobile && (
        <div style={{
          position: 'absolute',
          bottom: 60,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(8px)',
          borderRadius: 10,
          padding: '6px 14px',
          fontSize: '0.72rem',
          color: 'rgba(255,255,255,0.5)',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          zIndex: 5,
        }}>
          WASD / Arrow keys to skate · Space to jump · P to pause · R to respawn
        </div>
      )}

      {/* ── OVERLAYS ── */}
      {showMissionPanel && (
        <MissionPanel
          missions={SKATING_MISSIONS}
          progress={progress}
          onSelectMission={startMission}
          onClose={() => setShowMissionPanel(false)}
        />
      )}

      {gameMode === 'mission' && missionPhase === 'briefing' && activeMission && (
        <MissionBriefing
          mission={activeMission}
          onStart={launchMission}
          onCancel={() => { setGameMode('freeplay'); setActiveMission(null) }}
        />
      )}

      {gameMode === 'mission' && missionPhase === 'result' && missionResult && (
        <MissionResult
          result={missionResult}
          mission={activeMission}
          onRetry={retryMission}
          onContinue={exitMission}
        />
      )}

      {showDiscovery && (
        <DiscoveryPopup
          discovery={showDiscovery}
          onContinue={() => setShowDiscovery(null)}
        />
      )}

      {showPause && (
        <PauseMenu
          onResume={() => { setShowPause(false); setPaused(false) }}
          onExit={onExit}
        />
      )}
    </div>
  )
}
