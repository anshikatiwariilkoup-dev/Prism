import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';

const SURFACE_THEMES = {
  ice: {
    groundColor: '#7DD3FC',
    groundRoughness: 0.08,
    groundMetalness: 0.4,
    gridColor: 'rgba(255,255,255,0.25)',
    curbColor: '#38BDF8',
    particleColor: '#BAE6FD',
    name: 'Glacial Ice Track',
    muText: 'μ = 0.03 (Near-Zero Friction)',
  },
  wood: {
    groundColor: '#B45309',
    groundRoughness: 0.35,
    groundMetalness: 0.1,
    gridColor: 'rgba(253, 230, 138, 0.15)',
    curbColor: '#F59E0B',
    particleColor: '#FDE68A',
    name: 'Hardwood Roller Rink',
    muText: 'μ = 0.20 (Moderate Grip)',
  },
  concrete: {
    groundColor: '#374151',
    groundRoughness: 0.85,
    groundMetalness: 0.05,
    gridColor: 'rgba(255,255,255,0.12)',
    curbColor: '#EF4444',
    particleColor: '#9CA3AF',
    name: 'Street Skate Plaza',
    muText: 'μ = 0.50 (High Roughness)',
  },
  rubber: {
    groundColor: '#831843',
    groundRoughness: 0.95,
    groundMetalness: 0.0,
    gridColor: 'rgba(244, 114, 182, 0.2)',
    curbColor: '#DB2777',
    particleColor: '#F472B6',
    name: 'Olympic Rubber Track',
    muText: 'μ = 0.80 (Extreme Grip)',
  },
};

/* ── 3D Force Vector Arrow ── */
function ForceVectorArrow({ from, to, color, label, value }) {
  const vFrom = useMemo(() => new THREE.Vector3(...from), [from]);
  const vTo = useMemo(() => new THREE.Vector3(...to), [to]);
  const length = useMemo(() => Math.max(0.2, vFrom.distanceTo(vTo)), [vFrom, vTo]);
  
  const quaternion = useMemo(() => {
    const dir = new THREE.Vector3().subVectors(vTo, vFrom).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }, [vFrom, vTo]);

  if (length < 0.05) return null;

  return (
    <group position={from} quaternion={quaternion}>
      {/* Shaft */}
      <mesh position={[0, length * 0.4, 0]}>
        <cylinderGeometry args={[0.045, 0.045, length * 0.8, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>
      {/* Cone Tip */}
      <mesh position={[0, length * 0.9, 0]}>
        <coneGeometry args={[0.12, length * 0.22, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
      </mesh>
      {/* Floating 3D Badge */}
      <Html position={[0, length + 0.35, 0]} center distanceFactor={14}>
        <div style={{
          background: 'rgba(11, 14, 20, 0.85)',
          border: `1.5px solid ${color}`,
          color: '#fff',
          padding: '2px 8px',
          borderRadius: '12px',
          fontSize: '11px',
          fontWeight: 700,
          whiteSpace: 'nowrap',
          boxShadow: `0 0 10px ${color}40`,
          pointerEvents: 'none',
        }}>
          {label}: <span style={{ color }}>{value}</span>
        </div>
      </Html>
    </group>
  );
}

/* ── Skater 3D Character & Skateboard ── */
function SkaterCharacter({ velocity, deceleration, isMoving, hasStopped, massKg, showForces, frictionN }) {
  const wheelRotateRef = useRef(0);
  const leftFrontWheel = useRef();
  const rightFrontWheel = useRef();
  const leftBackWheel = useRef();
  const rightBackWheel = useRef();
  const bodyRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();

  useFrame((state, delta) => {
    if (isMoving && velocity > 0.05) {
      wheelRotateRef.current += velocity * delta * 12;
      const r = wheelRotateRef.current;
      if (leftFrontWheel.current) leftFrontWheel.current.rotation.z = r;
      if (rightFrontWheel.current) rightFrontWheel.current.rotation.z = r;
      if (leftBackWheel.current) leftBackWheel.current.rotation.z = r;
      if (rightBackWheel.current) rightBackWheel.current.rotation.z = r;

      // Dynamic forward lean based on velocity and braking
      if (bodyRef.current) {
        const leanForward = Math.min(0.25, velocity * 0.02);
        const leanBackBrake = Math.min(0.35, deceleration * 0.04);
        bodyRef.current.rotation.z = -leanForward + leanBackBrake;
      }
      // Arm balance sway
      if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 8) * 0.2;
        rightArmRef.current.rotation.x = -Math.sin(state.clock.elapsedTime * 8) * 0.2;
      }
    } else {
      // Idle bobbing / victory pose
      if (bodyRef.current) {
        if (hasStopped) {
          bodyRef.current.rotation.z = 0;
          bodyRef.current.position.y = 0.55 + Math.sin(state.clock.elapsedTime * 3) * 0.02;
        } else {
          bodyRef.current.position.y = 0.5 + Math.sin(state.clock.elapsedTime * 2) * 0.015;
          bodyRef.current.rotation.z = 0;
        }
      }
      if (hasStopped && leftArmRef.current && rightArmRef.current) {
        // Victory pose (hands raised)
        leftArmRef.current.rotation.z = 2.4;
        rightArmRef.current.rotation.z = -2.4;
      }
    }
  });

  const weightN = (massKg * 9.81).toFixed(0);
  const normalN = weightN;
  const fVectorLen = Math.min(2.5, Math.max(0.4, (frictionN / 450) * 2.0));

  return (
    <group>
      {/* ── SKATEBOARD ASSEMBLY ── */}
      <group position={[0, 0.12, 0]}>
        {/* Deck with grip tape top */}
        <mesh position={[0, 0.04, 0]} castShadow>
          <boxGeometry args={[1.1, 0.035, 0.32]} />
          <meshStandardMaterial color="#1E293B" roughness={0.9} />
        </mesh>
        {/* Underdeck graphics strip */}
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[0.9, 0.01, 0.24]} />
          <meshStandardMaterial color="#8B5CF6" emissive="#6D28D9" emissiveIntensity={0.4} />
        </mesh>
        {/* Front Truck */}
        <mesh position={[0.36, -0.01, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Back Truck */}
        <mesh position={[-0.36, -0.01, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* 4 Wheels */}
        <mesh ref={leftFrontWheel} position={[0.36, -0.04, 0.16]}>
          <cylinderGeometry args={[0.065, 0.065, 0.045, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#14B8A6" roughness={0.4} />
        </mesh>
        <mesh ref={rightFrontWheel} position={[0.36, -0.04, -0.16]}>
          <cylinderGeometry args={[0.065, 0.065, 0.045, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#14B8A6" roughness={0.4} />
        </mesh>
        <mesh ref={leftBackWheel} position={[-0.36, -0.04, 0.16]}>
          <cylinderGeometry args={[0.065, 0.065, 0.045, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#14B8A6" roughness={0.4} />
        </mesh>
        <mesh ref={rightBackWheel} position={[-0.36, -0.04, -0.16]}>
          <cylinderGeometry args={[0.065, 0.065, 0.045, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#14B8A6" roughness={0.4} />
        </mesh>
      </group>

      {/* ── SKATER CHARACTER (Low-Poly Stylized) ── */}
      <group ref={bodyRef} position={[0, 0.5, 0]}>
        {/* Legs in skater stance */}
        <mesh position={[0.2, -0.16, 0.05]} rotation={[0, 0, 0.15]}>
          <cylinderGeometry args={[0.06, 0.05, 0.42, 8]} />
          <meshStandardMaterial color="#1E1B4B" roughness={0.7} />
        </mesh>
        <mesh position={[-0.2, -0.16, -0.05]} rotation={[0, 0, -0.15]}>
          <cylinderGeometry args={[0.06, 0.05, 0.42, 8]} />
          <meshStandardMaterial color="#1E1B4B" roughness={0.7} />
        </mesh>
        {/* Skate Shoes */}
        <mesh position={[0.24, -0.36, 0.05]}>
          <boxGeometry args={[0.18, 0.08, 0.1]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
        <mesh position={[-0.24, -0.36, -0.05]}>
          <boxGeometry args={[0.18, 0.08, 0.1]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>

        {/* Torso / Hoodie */}
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[0.34, 0.48, 0.26]} />
          <meshStandardMaterial color="#7C3AED" roughness={0.6} />
        </mesh>
        {/* Jacket detail */}
        <mesh position={[0.12, 0.24, 0]}>
          <boxGeometry args={[0.12, 0.42, 0.27]} />
          <meshStandardMaterial color="#A78BFA" />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[0, 0.38, 0.17]}>
          <mesh position={[0.08, -0.18, 0.08]} rotation={[0, 0, -0.3]}>
            <cylinderGeometry args={[0.045, 0.04, 0.38, 8]} />
            <meshStandardMaterial color="#7C3AED" />
          </mesh>
          {/* Hand */}
          <mesh position={[0.18, -0.34, 0.12]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#FBBF24" />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0, 0.38, -0.17]}>
          <mesh position={[-0.08, -0.18, -0.08]} rotation={[0, 0, 0.3]}>
            <cylinderGeometry args={[0.045, 0.04, 0.38, 8]} />
            <meshStandardMaterial color="#7C3AED" />
          </mesh>
          {/* Hand */}
          <mesh position={[-0.18, -0.34, -0.12]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#FBBF24" />
          </mesh>
        </group>

        {/* Head */}
        <mesh position={[0, 0.58, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#FDE047" />
        </mesh>
        {/* Helmet / Cap */}
        <mesh position={[0.02, 0.65, 0]}>
          <sphereGeometry args={[0.16, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#14B8A6" roughness={0.3} metalness={0.2} />
        </mesh>
        {/* Visor */}
        <mesh position={[0.12, 0.64, 0]}>
          <boxGeometry args={[0.12, 0.02, 0.18]} />
          <meshStandardMaterial color="#0F766E" />
        </mesh>
      </group>

      {/* ── REAL-TIME 3D FORCE VECTORS ── */}
      {showForces && (
        <group position={[0, 0.5, 0]}>
          {/* Weight Force (Gravity pointing DOWN) */}
          <ForceVectorArrow
            from={[0, 0, 0]}
            to={[0, -1.5, 0]}
            color="#F59E0B"
            label="Weight (mg)"
            value={`${weightN} N`}
          />
          {/* Normal Force (Support pointing UP) */}
          <ForceVectorArrow
            from={[0, 0, 0]}
            to={[0, 1.5, 0]}
            color="#10B981"
            label="Normal (N)"
            value={`${normalN} N`}
          />
          {/* Kinetic Friction (Opposes motion, points BACKWARDS) */}
          {frictionN > 0 && isMoving && (
            <ForceVectorArrow
              from={[-0.2, -0.38, 0]}
              to={[-0.2 - fVectorLen, -0.38, 0]}
              color="#EF4444"
              label="Friction (fₖ)"
              value={`${frictionN.toFixed(0)} N`}
            />
          )}
        </group>
      )}
    </group>
  );
}

/* ── Main Scene Contents ── */
function SceneContents({
  surface,
  massKg,
  velocityMs,
  simResult,
  isAnimating,
  showForces,
  targetDistance,
  onAnimationComplete,
  cameraMode,
}) {
  const skaterRef = useRef();
  const currentPosRef = useRef(0);
  const currentVelRef = useRef(velocityMs);
  const animTimeRef = useRef(0);
  const [livePos, setLivePos] = useState(0);
  const [liveVel, setLiveVel] = useState(velocityMs);
  const [hasStopped, setHasStopped] = useState(false);

  const theme = SURFACE_THEMES[surface] || SURFACE_THEMES.ice;

  // Handle animation resets
  useEffect(() => {
    if (isAnimating) {
      animTimeRef.current = 0;
      currentPosRef.current = 0;
      currentVelRef.current = velocityMs;
      setHasStopped(false);
      setLivePos(0);
      setLiveVel(velocityMs);
    } else if (!simResult) {
      currentPosRef.current = 0;
      currentVelRef.current = velocityMs;
      setHasStopped(false);
      setLivePos(0);
      setLiveVel(velocityMs);
      if (skaterRef.current) skaterRef.current.position.x = 0;
    }
  }, [isAnimating, simResult, velocityMs]);

  // Main Physics & Animation Loop
  useFrame((state, delta) => {
    if (isAnimating && simResult && skaterRef.current) {
      animTimeRef.current += delta;
      const t = animTimeRef.current;
      const tStop = simResult.stopping_time_s;
      const a = simResult.deceleration_ms2;

      if (t <= tStop) {
        // Kinematics: x(t) = v0*t - 0.5*a*t^2, v(t) = v0 - a*t
        const v = Math.max(0, velocityMs - a * t);
        const x = velocityMs * t - 0.5 * a * t * t;
        currentPosRef.current = x;
        currentVelRef.current = v;
        skaterRef.current.position.x = x;
        setLivePos(x);
        setLiveVel(v);
      } else {
        // Final rest position
        currentPosRef.current = simResult.stopping_distance_m;
        currentVelRef.current = 0;
        skaterRef.current.position.x = simResult.stopping_distance_m;
        setLivePos(simResult.stopping_distance_m);
        setLiveVel(0);
        setHasStopped(true);
        onAnimationComplete();
      }
    }

    // Dynamic Camera Tracking
    if (skaterRef.current) {
      const sx = skaterRef.current.position.x;
      if (cameraMode === 'chase') {
        state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, sx - 4.5, 0.1);
        state.camera.position.y = 2.4;
        state.camera.position.z = 3.8;
        state.camera.lookAt(sx + 3.0, 1.0, 0);
      } else if (cameraMode === 'side') {
        state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, sx, 0.1);
        state.camera.position.y = 3.0;
        state.camera.position.z = 8.5;
        state.camera.lookAt(sx, 1.0, 0);
      }
    }
  });

  // Track Distance Markers (every 5m up to 80m)
  const trackMarkers = useMemo(() => {
    const list = [];
    for (let d = 0; d <= 80; d += 5) list.push(d);
    return list;
  }, []);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[20, 30, 20]} intensity={1.2} castShadow />
      <pointLight position={[-10, 15, -10]} intensity={0.4} />

      {/* ── THE 3D TRACK ── */}
      <group position={[35, 0, 0]}>
        {/* Main Road Surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[120, 6]} />
          <meshStandardMaterial
            color={theme.groundColor}
            roughness={theme.groundRoughness}
            metalness={theme.groundMetalness}
          />
        </mesh>

        {/* Curb Rails (Left & Right) */}
        <mesh position={[0, 0.12, 3.1]}>
          <boxGeometry args={[120, 0.24, 0.2]} />
          <meshStandardMaterial color={theme.curbColor} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.12, -3.1]}>
          <boxGeometry args={[120, 0.24, 0.2]} />
          <meshStandardMaterial color={theme.curbColor} metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Center Dashed Lane Stripe */}
        {trackMarkers.map((m) => (
          <mesh key={`dash-${m}`} position={[m - 35, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.5, 0.15]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
          </mesh>
        ))}
      </group>

      {/* ── DISTANCE MILEPOSTS & FLAGS ── */}
      {trackMarkers.map((dist) => (
        <group key={`marker-${dist}`} position={[dist, 0, -3.4]}>
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.4, 8]} />
            <meshStandardMaterial color="#64748B" />
          </mesh>
          <mesh position={[0, 1.45, 0]}>
            <boxGeometry args={[0.45, 0.26, 0.04]} />
            <meshStandardMaterial
              color={dist === targetDistance ? '#F59E0B' : '#1E293B'}
              emissive={dist === targetDistance ? '#D97706' : '#000000'}
              emissiveIntensity={0.5}
            />
          </mesh>
          <Html position={[0, 1.45, 0]} center distanceFactor={16}>
            <div style={{
              color: dist === targetDistance ? '#F59E0B' : '#E2E8F0',
              fontWeight: 800,
              fontSize: '11px',
              fontFamily: 'monospace',
              pointerEvents: 'none',
            }}>
              {dist}m
            </div>
          </Html>
        </group>
      ))}

      {/* ── TARGET STOP CHALLENGE ZONE (BULLSEYE) ── */}
      {targetDistance && (
        <group position={[targetDistance, 0.015, 0]}>
          {/* Target Ring Area */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.2, 2.0, 32]} />
            <meshBasicMaterial color="#F59E0B" transparent opacity={0.35} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.9, 2.0, 32]} />
            <meshBasicMaterial color="#F59E0B" />
          </mesh>
          {/* Vertical Target Gate Beam */}
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 5, 8]} />
            <meshBasicMaterial color="#F59E0B" transparent opacity={0.4} />
          </mesh>
          <Html position={[0, 4.2, 0]} center distanceFactor={14}>
            <div style={{
              background: '#F59E0B',
              color: '#000',
              padding: '4px 10px',
              borderRadius: '8px',
              fontWeight: 900,
              fontSize: '12px',
              letterSpacing: '0.05em',
              boxShadow: '0 0 15px rgba(245, 158, 11, 0.7)',
              whiteSpace: 'nowrap',
            }}>
              🎯 TARGET: {targetDistance}m
            </div>
          </Html>
        </group>
      )}

      {/* ── CALCULATED STOPPING MARKER ── */}
      {simResult && (
        <group position={[simResult.stopping_distance_m, 0, 0]}>
          <mesh position={[0, 1.2, 0]}>
            <planeGeometry args={[0.06, 2.4]} />
            <meshBasicMaterial color="#EC4899" transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>
          <Html position={[0, 2.6, 0]} center distanceFactor={14}>
            <div style={{
              background: 'rgba(236, 72, 153, 0.9)',
              color: '#fff',
              padding: '3px 8px',
              borderRadius: '6px',
              fontWeight: 700,
              fontSize: '11px',
              whiteSpace: 'nowrap',
              boxShadow: '0 0 12px rgba(236, 72, 153, 0.5)',
            }}>
              🏁 Stop: {simResult.stopping_distance_m.toFixed(1)}m
            </div>
          </Html>
        </group>
      )}

      {/* ── SKATER ENTITY ── */}
      <group ref={skaterRef} position={[0, 0, 0]}>
        <SkaterCharacter
          velocity={liveVel}
          deceleration={simResult?.deceleration_ms2 || 0}
          isMoving={isAnimating && liveVel > 0.05}
          hasStopped={hasStopped}
          massKg={massKg}
          showForces={showForces}
          frictionN={simResult?.friction_force_n || 0}
        />
      </group>
    </>
  );
}

/* ── Complete 3D Canvas Container with Live Mobile-Game Style HUD ── */
export default function SkatingScene({
  surface = 'ice',
  massKg = 60,
  velocityMs = 5,
  simResult = null,
  isAnimating = false,
  showForces = true,
  targetDistance = null,
  onAnimationComplete = () => {},
  onKickPush = () => {},
}) {
  const [cameraMode, setCameraMode] = useState('chase'); // 'chase' | 'side' | 'orbit'

  const currentSpeed = isAnimating && simResult ? (velocityMs).toFixed(1) : (velocityMs).toFixed(1);
  const surfaceInfo = SURFACE_THEMES[surface] || SURFACE_THEMES.ice;

  return (
    <div style={{ position: 'relative', width: '100%', height: '520px', background: '#0B0E14', borderRadius: '16px', overflow: 'hidden' }}>
      
      {/* ── Top Game HUD: Speedometer & Telemetry ── */}
      <div style={{
        position: 'absolute',
        top: 14,
        left: 16,
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        background: 'rgba(11, 14, 20, 0.85)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '8px 16px',
        borderRadius: '30px',
        color: '#fff',
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
          <span style={{ fontSize: '11px', color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 700 }}>Speed</span>
          <span style={{ fontSize: '20px', fontWeight: 900, color: '#10B981', fontFamily: 'monospace' }}>
            {currentSpeed}
          </span>
          <span style={{ fontSize: '11px', color: '#6B7280' }}>m/s</span>
        </div>
        <div style={{ width: '1px', height: '18px', background: 'rgba(255,255,255,0.15)' }} />
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
          <span style={{ fontSize: '11px', color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 700 }}>Surface</span>
          <span style={{ fontSize: '12px', fontWeight: 700, color: surfaceInfo.curbColor }}>
            {surfaceInfo.name}
          </span>
        </div>
      </div>

      {/* ── Camera Viewport Switcher ── */}
      <div style={{
        position: 'absolute',
        top: 14,
        right: 16,
        zIndex: 10,
        display: 'flex',
        gap: '6px',
        background: 'rgba(11, 14, 20, 0.85)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '4px',
        borderRadius: '20px',
      }}>
        {[
          { id: 'chase', label: '🎥 Chase Cam' },
          { id: 'side', label: '📐 Track Side' },
          { id: 'orbit', label: '🔄 360° Free' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => setCameraMode(m.id)}
            style={{
              background: cameraMode === m.id ? '#7C3AED' : 'transparent',
              color: cameraMode === m.id ? '#fff' : '#9CA3AF',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '16px',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* ── Quick Action Touch Bar (Mobile/Game Style) ── */}
      <div style={{
        position: 'absolute',
        bottom: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
        display: 'flex',
        gap: '10px',
        background: 'rgba(11, 14, 20, 0.9)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        padding: '8px 14px',
        borderRadius: '30px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
      }}>
        <button
          onClick={onKickPush}
          style={{
            background: 'linear-gradient(135deg, #10B981, #059669)',
            color: '#fff',
            border: 'none',
            padding: '8px 18px',
            borderRadius: '20px',
            fontWeight: 800,
            fontSize: '13px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 0 14px rgba(16, 185, 129, 0.4)',
          }}
        >
          <span>🛹</span> Push / Kick (+2 m/s)
        </button>
      </div>

      {/* ── R3F Canvas ── */}
      <Canvas
        camera={{ position: [-4, 3, 5], fov: 45 }}
        style={{ width: '100%', height: '100%' }}
        shadows
      >
        {cameraMode === 'orbit' && <OrbitControls enablePan={true} enableZoom={true} />}
        <SceneContents
          surface={surface}
          massKg={massKg}
          velocityMs={velocityMs}
          simResult={simResult}
          isAnimating={isAnimating}
          showForces={showForces}
          targetDistance={targetDistance}
          onAnimationComplete={onAnimationComplete}
          cameraMode={cameraMode}
        />
      </Canvas>
    </div>
  );
}
