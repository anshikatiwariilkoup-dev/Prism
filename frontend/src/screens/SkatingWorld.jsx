import { useRef, useState, useEffect, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sky, Stars as DreiStars, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import {
  updatePhysics, createPhysicsState, checkCollision,
  SURFACES
} from '../physics.js'
import {
  SKATING_MISSIONS
} from '../missions.js'
import {
  addXP, addDiscovery, completeMission, unlockAchievement
} from '../storage.js'

// ─────────────────────────────────────────────────────────────
// WORLD MAP DEFINITIONS
// ─────────────────────────────────────────────────────────────
const SURFACE_MAP = [
  // Central concrete plaza
  { surface: 'concrete', xMin: -16, xMax: 16, zMin: -16, zMax: 16 },
  // Ice patch north
  { surface: 'ice', xMin: -14, xMax: 14, zMin: 16, zMax: 42 },
  // Grass east
  { surface: 'grass', xMin: 16, xMax: 50, zMin: -20, zMax: 20 },
  // Wood west
  { surface: 'wood', xMin: -50, xMax: -16, zMin: -20, zMax: 20 },
  // Downhill zone south (starts at height 12 at z=-55 and ramps down smoothly to 0 at z=-16)
  { surface: 'concrete', type: 'slope', xMin: -12, xMax: 12, zMin: -55, zMax: -16, heightStart: 12, heightEnd: 0 },
]

// Natural, well-spaced obstacles (leaving plenty of open skating runway)
const OBSTACLES = [
  { x: 10, z: 8, radius: 1.0, type: 'cone', color: '#FF6584' },
  { x: -10, z: 8, radius: 1.0, type: 'cone', color: '#FFD93D' },
  { x: 8, z: -8, radius: 1.2, type: 'barrel', color: '#6C63FF' },
  { x: -8, z: -8, radius: 1.2, type: 'barrel', color: '#6C63FF' },
  { x: 26, z: 8, radius: 1.0, type: 'cone', color: '#43E97B' },
  { x: -28, z: -6, radius: 1.0, type: 'cone', color: '#FF6584' },
  { x: 5, z: 32, radius: 1.0, type: 'cone', color: '#4FACFE' },
  { x: -5, z: 32, radius: 1.0, type: 'cone', color: '#FFD93D' },
]

// ─────────────────────────────────────────────────────────────
// 3D SKATER CHARACTER (Facing Forward Along Local +Z)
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
    const moving = Math.abs(speed) > 0.1
    if (moving) {
      t.current += delta * Math.min(Math.abs(speed) * 1.1, 7.5)
    }

    // Dynamic skating stride animation
    const swing = moving ? Math.sin(t.current) * 0.45 * Math.min(Math.abs(speed) / 4.0, 1) : 0
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.55
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.55

    // Visual roll into turns
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, physState.tilt || 0, 0.2)

    // Gentle up-and-down stride bounce
    if (bodyRef.current) {
      bodyRef.current.position.y = moving ? Math.abs(Math.sin(t.current)) * 0.05 : 0
    }
  })

  const helmetColor = '#6C63FF'
  const suitColor = '#1E1E35'
  const skinColor = '#FFCBA4'

  return (
    <group ref={groupRef}>
      {/* Helmet */}
      <mesh position={[0, 1.78, 0]} castShadow>
        <sphereGeometry args={[0.22, 12, 10]} />
        <meshLambertMaterial color={helmetColor} />
      </mesh>
      {/* Visor pointing forward (+Z) */}
      <mesh position={[0, 1.73, 0.17]} castShadow>
        <boxGeometry args={[0.28, 0.09, 0.06]} />
        <meshLambertMaterial color="#87CEEB" transparent opacity={0.7} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.58, 0]} castShadow>
        <sphereGeometry args={[0.18, 10, 8]} />
        <meshLambertMaterial color={skinColor} />
      </mesh>
      {/* Torso */}
      <group ref={bodyRef}>
        <mesh position={[0, 1.2, 0]} castShadow>
          <boxGeometry args={[0.38, 0.5, 0.22]} />
          <meshLambertMaterial color={suitColor} />
        </mesh>
        {/* Left arm */}
        <group ref={leftArmRef} position={[0.26, 1.28, 0]}>
          <mesh castShadow position={[0, -0.16, 0]}>
            <boxGeometry args={[0.1, 0.38, 0.1]} />
            <meshLambertMaterial color={helmetColor} />
          </mesh>
        </group>
        {/* Right arm */}
        <group ref={rightArmRef} position={[-0.26, 1.28, 0]}>
          <mesh castShadow position={[0, -0.16, 0]}>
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
      {/* Left leg + skate */}
      <group ref={leftLegRef} position={[0.14, 0.8, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.14, 0.44, 0.14]} />
          <meshLambertMaterial color="#2A2A4A" />
        </mesh>
        <mesh position={[0, -0.48, 0.04]} castShadow>
          <boxGeometry args={[0.14, 0.09, 0.3]} />
          <meshLambertMaterial color="#4FACFE" />
        </mesh>
        <mesh position={[0, -0.54, 0.04]}>
          <boxGeometry args={[0.02, 0.04, 0.28]} />
          <meshLambertMaterial color="silver" />
        </mesh>
      </group>
      {/* Right leg + skate */}
      <group ref={rightLegRef} position={[-0.14, 0.8, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.14, 0.44, 0.14]} />
          <meshLambertMaterial color="#2A2A4A" />
        </mesh>
        <mesh position={[0, -0.48, 0.04]} castShadow>
          <boxGeometry args={[0.14, 0.09, 0.3]} />
          <meshLambertMaterial color="#4FACFE" />
        </mesh>
        <mesh position={[0, -0.54, 0.04]}>
          <boxGeometry args={[0.02, 0.04, 0.28]} />
          <meshLambertMaterial color="silver" />
        </mesh>
      </group>
    </group>
  )
}

// ─────────────────────────────────────────────────────────────
// SKATE PARK 3D ENVIRONMENT
// ─────────────────────────────────────────────────────────────
function SkatePark() {
  return (
    <group>
      {/* Main Concrete Plaza (smooth light grey) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 32]} />
        <meshLambertMaterial color="#9AA0A6" />
      </mesh>

      {/* Surface boundary border lines on concrete */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[15.6, 16.0, 4]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
      </mesh>

      {/* Ice Patch - North (Z = +16 to +42) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 29]} receiveShadow>
        <planeGeometry args={[28, 26]} />
        <meshLambertMaterial color="#A8D8EA" />
      </mesh>
      {/* Ice gloss effect */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 29]}>
        <planeGeometry args={[27.6, 25.6]} />
        <meshBasicMaterial color="#E0F7FA" transparent opacity={0.35} />
      </mesh>

      {/* Grass Field - East (X = +16 to +50) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[33, 0, 0]} receiveShadow>
        <planeGeometry args={[34, 40]} />
        <meshLambertMaterial color="#56AB2F" />
      </mesh>

      {/* Wooden Platform - West (X = -50 to -16) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-33, 0, 0]} receiveShadow>
        <planeGeometry args={[34, 40]} />
        <meshLambertMaterial color="#C8864E" />
      </mesh>
      {/* Wooden plank separation lines */}
      {[-45, -40, -35, -30, -25, -20].map(x => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, 0]}>
          <planeGeometry args={[0.15, 40]} />
          <meshBasicMaterial color="#8D5524" />
        </mesh>
      ))}

      {/* Downhill Slope - South (from Z=-55 down to Z=-16, elevation 12 to 0) */}
      <mesh
        position={[0, 6, -35.5]}
        rotation={[Math.atan2(12, 39), 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[24, Math.sqrt(39 * 39 + 12 * 12)]} />
        <meshLambertMaterial color="#88929A" />
      </mesh>
      {/* Top platform at downhill start */}
      <mesh position={[0, 12, -63]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 16]} />
        <meshLambertMaterial color="#7D868E" />
      </mesh>

      {/* Distant landscape */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshLambertMaterial color="#1E392A" />
      </mesh>

      {/* Outer arena safety curbs */}
      {[
        [0, 0.4, -68, 136, 0.8, 0.8],
        [0, 0.4, 68, 136, 0.8, 0.8],
        [-68, 0.4, 0, 0.8, 0.8, 136],
        [68, 0.4, 0, 0.8, 0.8, 136],
      ].map(([x, y, z, w, h, d], i) => (
        <mesh key={i} position={[x, y, z]} castShadow receiveShadow>
          <boxGeometry args={[w, h, d]} />
          <meshLambertMaterial color="#3A3E4E" />
        </mesh>
      ))}

      {/* Trees decorating the park periphery */}
      <Tree position={[24, 0, 22]} />
      <Tree position={[38, 0, -14]} />
      <Tree position={[40, 0, 16]} />
      <Tree position={[-38, 0, 24]} />
      <Tree position={[-42, 0, -22]} />

      {/* Street lamps with soft lighting */}
      <Lamp position={[15, 0, 15]} />
      <Lamp position={[-15, 0, 15]} />
      <Lamp position={[15, 0, -15]} />
      <Lamp position={[-15, 0, -15]} />
    </group>
  )
}

function Tree({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.28, 2.4, 7]} />
        <meshLambertMaterial color="#5D4037" />
      </mesh>
      <mesh position={[0, 3.2, 0]} castShadow>
        <coneGeometry args={[1.5, 3.0, 8]} />
        <meshLambertMaterial color="#2E7D32" />
      </mesh>
      <mesh position={[0, 4.5, 0]} castShadow>
        <coneGeometry args={[1.0, 2.2, 8]} />
        <meshLambertMaterial color="#388E3C" />
      </mesh>
    </group>
  )
}

function Lamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.8, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 5.6, 6]} />
        <meshLambertMaterial color="#4A4A5A" />
      </mesh>
      <mesh position={[0, 5.6, 0]}>
        <sphereGeometry args={[0.25, 10, 8]} />
        <meshBasicMaterial color="#FFF9C4" />
      </mesh>
      <pointLight position={[0, 5.6, 0]} intensity={0.6} distance={14} color="#FFF9C4" />
    </group>
  )
}

function Obstacles() {
  return (
    <group>
      {OBSTACLES.map((obs, i) => (
        <group key={i} position={[obs.x, 0, obs.z]}>
          {obs.type === 'cone' ? (
            <mesh position={[0, 0.5, 0]} castShadow>
              <coneGeometry args={[obs.radius * 0.45, 1.0, 10]} />
              <meshLambertMaterial color={obs.color} />
            </mesh>
          ) : (
            <mesh position={[0, 0.6, 0]} castShadow>
              <cylinderGeometry args={[obs.radius * 0.45, obs.radius * 0.45, 1.2, 12]} />
              <meshLambertMaterial color={obs.color} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

// ─────────────────────────────────────────────────────────────
// MISSION GOAL MARKER
// ─────────────────────────────────────────────────────────────
function GoalMarker({ position, radius = 3 }) {
  const ringRef = useRef()
  const starRef = useRef()

  useFrame((state) => {
    if (ringRef.current) ringRef.current.rotation.z += 0.025
    if (starRef.current) {
      starRef.current.rotation.y += 0.03
      starRef.current.position.y = 2.0 + Math.sin(state.clock.elapsedTime * 2.5) * 0.25
    }
  })

  return (
    <group position={[position.x, 0, position.z]}>
      {/* Ground pulsing ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[radius - 0.4, radius, 32]} />
        <meshBasicMaterial color="#FFD93D" transparent opacity={0.8} />
      </mesh>
      {/* Rotating golden star marker */}
      <group ref={starRef}>
        <mesh position={[0, 0, 0]}>
          <octahedronGeometry args={[0.6]} />
          <meshLambertMaterial color="#FFD93D" />
        </mesh>
      </group>
      <pointLight position={[0, 1.5, 0]} intensity={1.2} distance={10} color="#FFD93D" />
    </group>
  )
}

function RollingBall({ position, visible }) {
  const ref = useRef()
  useFrame((_, dt) => {
    if (ref.current && visible) {
      ref.current.rotation.x += dt * 3
    }
  })
  if (!visible) return null
  return (
    <group position={[position.x, 0.6, position.z]}>
      <mesh ref={ref} castShadow>
        <sphereGeometry args={[0.65, 16, 12]} />
        <meshLambertMaterial color="#ffffff" />
      </mesh>
    </group>
  )
}

// ─────────────────────────────────────────────────────────────
// SMOOTH THIRD-PERSON FOLLOW CAMERA
// ─────────────────────────────────────────────────────────────
function CameraController({ physState }) {
  const { camera } = useThree()
  const targetPos = useRef(new THREE.Vector3())
  const camPos = useRef(new THREE.Vector3(0, 5, -8))

  useFrame(() => {
    const { position, rotation } = physState

    // Focus point: skater's chest
    targetPos.current.set(position.x, position.y + 1.2, position.z)

    // Camera placement: strictly behind skater along their direction of motion
    // Skater faces dir (sin(rot), 0, cos(rot)). Behind skater is -dir.
    const dist = 7.5
    const height = 4.2
    const behindX = position.x - Math.sin(rotation) * dist
    const behindZ = position.z - Math.cos(rotation) * dist
    const desiredY = position.y + height

    const desiredPos = new THREE.Vector3(behindX, desiredY, behindZ)

    // Smooth lerp (0.12) ensures zero camera jitter and responsive turning
    camPos.current.lerp(desiredPos, 0.12)
    camera.position.copy(camPos.current)
    camera.lookAt(targetPos.current)
  })

  return null
}

// Skater mesh in world coordinates
function SkaterMesh({ physState }) {
  const groupRef = useRef()

  useFrame(() => {
    if (!groupRef.current) return
    groupRef.current.position.set(
      physState.position.x,
      physState.position.y,
      physState.position.z
    )
    // Character models point along +Z; physState.rotation is the yaw
    groupRef.current.rotation.y = physState.rotation
  })

  return (
    <group ref={groupRef}>
      <Skater physState={physState} speed={physState.speed} />
    </group>
  )
}

function PhysicsController({ inputRef, physRef, onStateChange }) {
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const input = inputRef.current
    const nextState = updatePhysics(physRef.current, input, dt, SURFACE_MAP)

    // Collision response with obstacles
    const col = checkCollision(nextState.position, OBSTACLES)
    if (col.hit) {
      nextState.position.x += col.normal.x * 0.4
      nextState.position.z += col.normal.z * 0.4
      nextState.speed *= 0.5
    }

    physRef.current = nextState
    onStateChange({ ...nextState })
  })
  return null
}

// ─────────────────────────────────────────────────────────────
// DIALOG & OVERLAY COMPONENTS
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
          {missions.map((m) => {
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

function MobileControls({ onInput }) {
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 })
  const touchIdRef = useRef(null)
  const centerRef = useRef({ x: 0, y: 0 })

  const handleTouchStart = (e) => {
    const touch = e.touches[0]
    touchIdRef.current = touch.identifier
    const rect = e.currentTarget.getBoundingClientRect()
    centerRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    e.preventDefault()
  }

  const handleTouchMove = (e) => {
    for (let i = 0; i < e.touches.length; i++) {
      if (e.touches[i].identifier === touchIdRef.current) {
        const dx = e.touches[i].clientX - centerRef.current.x
        const dy = e.touches[i].clientY - centerRef.current.y
        const maxDist = 42
        const dist = Math.sqrt(dx * dx + dy * dy)
        const clampedDist = Math.min(dist, maxDist)
        const angle = Math.atan2(dy, dx)
        const knobX = Math.cos(angle) * clampedDist
        const knobY = Math.sin(angle) * clampedDist
        setKnobPos({ x: knobX, y: knobY })

        const nx = dx / maxDist
        const ny = dy / maxDist
        onInput({
          steer: Math.max(-1, Math.min(1, nx * 1.2)),
          forward: ny < -0.25,
          backward: ny > 0.35,
        })
        e.preventDefault()
        return
      }
    }
  }

  const handleTouchEnd = () => {
    touchIdRef.current = null
    setKnobPos({ x: 0, y: 0 })
    onInput({ steer: 0, forward: false, backward: false })
  }

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        position: 'absolute',
        bottom: 80,
        left: 24,
        width: 110,
        height: 110,
        borderRadius: '50%',
        background: 'rgba(25, 25, 45, 0.65)',
        backdropFilter: 'blur(10px)',
        border: '2px solid rgba(255, 255, 255, 0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        touchAction: 'none',
        zIndex: 30,
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #6C63FF, #8B85FF)',
          boxShadow: '0 4px 15px rgba(108, 99, 255, 0.6)',
          transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
          transition: knobPos.x === 0 && knobPos.y === 0 ? 'transform 0.15s ease-out' : 'none',
          pointerEvents: 'none',
        }}
      />
    </div>
  )
}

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
  const [missionPhase, setMissionPhase] = useState('briefing') // briefing | playing | result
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

  // ── Keyboard Controls ───────────────────────────
  useEffect(() => {
    const onDown = (e) => {
      keysRef.current.add(e.code)
      if (e.code === 'KeyP') togglePause()
      if (e.code === 'KeyR') respawn()
    }
    const onUp = (e) => keysRef.current.delete(e.code)
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
    }
  }, [])

  // Poll keys every animation frame for fluid input
  useEffect(() => {
    let raf
    const poll = () => {
      const k = keysRef.current
      inputRef.current = {
        forward:  k.has('ArrowUp')    || k.has('KeyW'),
        backward: k.has('ArrowDown')  || k.has('KeyS'),
        steer:   (k.has('ArrowLeft')  || k.has('KeyA') ? 1 : 0)
                -(k.has('ArrowRight') || k.has('KeyD') ? 1 : 0),
        jump:    k.has('Space'),
      }
      raf = requestAnimationFrame(poll)
    }
    raf = requestAnimationFrame(poll)
    return () => cancelAnimationFrame(raf)
  }, [])

  // ── Mission timer countdown ────────────────────
  useEffect(() => {
    if (gameMode === 'mission' && missionPhase === 'playing' && !paused) {
      timerRef.current = setInterval(() => {
        setMissionTimer(t => {
          const next = t - 1
          if (next <= 0) { failMission('Time is up! Try again!'); return 0 }
          return next
        })
      }, 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [gameMode, missionPhase, paused, activeMission])

  // ── Mission goal check ─────────────────────────
  useEffect(() => {
    if (gameMode !== 'mission' || missionPhase !== 'playing' || !activeMission) return
    const interval = setInterval(() => {
      const pos = physRef.current.position
      const goal = activeMission.setup.goalPos
      const dist = Math.sqrt((pos.x - goal.x) ** 2 + (pos.z - goal.z) ** 2)
      if (dist < activeMission.setup.goalRadius) {
        clearInterval(interval)
        succeedMission()
      }
    }, 200)
    return () => clearInterval(interval)
  }, [gameMode, missionPhase, activeMission])

  // First skate badge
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
    let stars = 1
    if (timeLeft > totalTime * 0.6) stars = 3
    else if (timeLeft > totalTime * 0.3) stars = 2

    const xpGained = stars * 25
    const result = { success: true, stars, xp: xpGained, message: 'You made it! Amazing skating! 🎉' }
    setMissionResult(result)
    setMissionPhase('result')
    clearInterval(timerRef.current)

    updateProgress(p => {
      let np = completeMission(p, 'skating', activeMission.id, stars)
      np = addXP(np, xpGained)
      np = addDiscovery(np, activeMission.discovery.id)
      np = unlockAchievement(np, 'discoverer')
      if (activeMission.id === 'slippery_surprise') np = unlockAchievement(np, 'ice_crosser')
      if (activeMission.id === 'stop_before_ball') np = unlockAchievement(np, 'full_stop')
      if (activeMission.id === 'changing_track') np = unlockAchievement(np, 'surface_master')
      if (activeMission.id === 'downhill_challenge') np = unlockAchievement(np, 'hill_conqueror')
      if (activeMission.id === 'design_route') np = unlockAchievement(np, 'route_designer')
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
    if (missionResult?.success && activeMission?.discovery) {
      setTimeout(() => setShowDiscovery(activeMission.discovery), 300)
    }
  }, [missionResult, activeMission])

  const currentSurface = SURFACES[physState.surface] || SURFACES.concrete
  const surfaceEmoji = {
    concrete: '🛣️', ice: '🧊', grass: '🌿', wood: '🪵', ramp: '🛹',
  }[physState.surface] || '🛣️'

  const speedKmh = Math.round(Math.abs(physState.speed) * 3.6)

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', background: '#0a0a1a', overflow: 'hidden' }}>
      {/* ── 3D Canvas ── */}
      <Canvas
        shadows
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <PerspectiveCamera makeDefault fov={70} near={0.1} far={500} />

        {/* Realistic Lighting */}
        <ambientLight intensity={0.65} color="#ffffff" />
        <directionalLight
          position={[20, 45, 15]}
          intensity={1.3}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-far={160}
          shadow-camera-left={-70}
          shadow-camera-right={70}
          shadow-camera-top={70}
          shadow-camera-bottom={-70}
          color="#FFF8E7"
        />
        <hemisphereLight args={['#87CEEB', '#1E392A', 0.45]} />
        <fog attach="fog" args={['#0a0a1a', 75, 200]} />

        {/* Sky with stars */}
        <Sky sunPosition={[20, 45, 15]} turbidity={3.5} rayleigh={0.6} />
        <DreiStars radius={110} depth={30} count={900} factor={4} fade />

        {/* Environments & Obstacles */}
        <SkatePark />
        <Obstacles />

        {/* Goal marker during mission */}
        {gameMode === 'mission' && missionPhase === 'playing' && activeMission && (
          <GoalMarker position={activeMission.setup.goalPos} radius={activeMission.setup.goalRadius} />
        )}

        {/* Rolling ball in mission 2 */}
        <RollingBall
          position={{ x: 0, y: 0, z: 15 }}
          visible={gameMode === 'mission' && missionPhase === 'playing' && activeMission?.id === 'stop_before_ball'}
        />

        {/* Animated Skater Character */}
        <SkaterMesh physState={physState} />

        {/* Smooth Follow Camera */}
        <CameraController physState={physState} />

        {/* Physics calculation loop */}
        {!paused && (
          <PhysicsController
            inputRef={inputRef}
            physRef={physRef}
            onStateChange={setPhysState}
          />
        )}
      </Canvas>

      {/* ── Minimal Gaming HUD ── */}
      <div className="game-hud" style={{ pointerEvents: 'none' }}>
        {/* Left: Speed & Surface */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, pointerEvents: 'auto' }}>
          <div className="hud-pill" style={{ color: '#43E97B' }}>
            💨 {speedKmh} km/h
          </div>
          <div className="hud-pill" style={{ color: currentSurface.grip.includes('low') ? '#4FACFE' : 'var(--text)' }}>
            {surfaceEmoji} {currentSurface.name}
          </div>
        </div>

        {/* Right: Mode & Timer */}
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

      {/* Mobile controls */}
      {isMobile && !showMissionPanel && !showPause && !showDiscovery && missionPhase !== 'briefing' && missionPhase !== 'result' && (
        <MobileControls onInput={handleMobileInput} />
      )}

      {isMobile && missionPhase === 'playing' && (
        <div style={{ position: 'absolute', bottom: 95, right: 24, zIndex: 25 }}>
          <button
            className="btn btn-secondary"
            style={{
              width: 60, height: 60, borderRadius: '50%', padding: 0,
              background: 'linear-gradient(135deg, #6C63FF, #8B85FF)',
              boxShadow: '0 4px 15px rgba(108, 99, 255, 0.5)',
              fontSize: '1.4rem',
              color: 'white',
              border: 'none',
            }}
            onTouchStart={() => { inputRef.current.jump = true }}
            onTouchEnd={() => { inputRef.current.jump = false }}
          >
            ⬆
          </button>
        </div>
      )}

      {/* Keyboard Controls Hint */}
      {!isMobile && (
        <div style={{
          position: 'absolute',
          bottom: 56,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(15, 15, 26, 0.65)',
          backdropFilter: 'blur(8px)',
          borderRadius: 20,
          padding: '6px 16px',
          fontSize: '0.75rem',
          color: 'rgba(255,255,255,0.7)',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          zIndex: 5,
        }}>
          <b>W / ↑</b> Accelerate · <b>A/D / ←/→</b> Steer · <b>S / ↓</b> Brake · <b>Space</b> Jump
        </div>
      )}

      {/* ── Dialog Overlays ── */}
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
