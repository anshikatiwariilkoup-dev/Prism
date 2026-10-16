import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';

const SURFACE_COLORS = {
  ice: '#A5F3FC',
  wood: '#FDE68A',
  concrete: '#9CA3AF',
  rubber: '#4B5563',
};

function ArrowMesh({ from, to, color, label }) {
  const dir = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)).normalize();
  const length = new THREE.Vector3(...to).distanceTo(new THREE.Vector3(...from));
  const axis = new THREE.Vector3(0, 1, 0);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(axis, dir);
  
  return (
    <group position={from} quaternion={quaternion}>
      <mesh position={[0, length * 0.4, 0]}>
        <cylinderGeometry args={[0.04, 0.04, length * 0.8, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, length * 0.9, 0]}>
        <coneGeometry args={[0.12, length * 0.2, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {label && (
        <Html position={[0, length + 0.3, 0]} center>
          <div style={{ color, fontWeight: 'bold', textShadow: '1px 1px 2px #000', whiteSpace: 'nowrap', fontSize: '0.9rem' }}>
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}

function Trail({ positions }) {
  const points = useMemo(() => {
    return positions.map(p => new THREE.Vector3(p, 0.02, 0));
  }, [positions]);

  const lineGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    if (points.length > 1) {
      geo.setFromPoints(points);
    }
    return geo;
  }, [points]);

  if (points.length < 2) return null;

  return (
    <line geometry={lineGeometry}>
      <lineBasicMaterial color="#8B5CF6" linewidth={3} />
    </line>
  );
}

function SceneContents({ surface, massKg, velocityMs, simResult, isAnimating, showForces, onAnimationComplete }) {
  const skaterGroupRef = useRef();
  const cameraRef = useRef();
  const animTimeRef = useRef(0);
  const trailPositionsRef = useRef([]);
  const [trail, setTrail] = useState([]);

  useEffect(() => {
    if (isAnimating) {
      animTimeRef.current = 0;
      trailPositionsRef.current = [0];
      setTrail([0]);
      if (skaterGroupRef.current) {
        skaterGroupRef.current.position.x = 0;
      }
    } else if (!simResult) {
      trailPositionsRef.current = [];
      setTrail([]);
      if (skaterGroupRef.current) {
        skaterGroupRef.current.position.x = 0;
      }
    }
  }, [isAnimating, simResult]);

  useFrame((state, delta) => {
    if (isAnimating && simResult && skaterGroupRef.current) {
      animTimeRef.current += delta;
      
      const t = animTimeRef.current;
      const stopT = simResult.stopping_time_s;
      
      if (t <= stopT) {
        // Find position by interpolating velocity array or simply using kinematics
        // The API returns arrays but simple kinematics is smoother for useFrame
        const v0 = velocityMs;
        const a = -simResult.deceleration_ms2;
        const pos = v0 * t + 0.5 * a * t * t;
        skaterGroupRef.current.position.x = pos;
        
        if (pos - trailPositionsRef.current[trailPositionsRef.current.length - 1] > 0.5) {
          trailPositionsRef.current.push(pos);
          setTrail([...trailPositionsRef.current]);
        }
        
      } else {
        skaterGroupRef.current.position.x = simResult.stopping_distance_m;
        onAnimationComplete();
      }
    } else if (!isAnimating && !simResult && skaterGroupRef.current) {
      // Idle bobbing
      skaterGroupRef.current.position.y = 0.5 + Math.sin(state.clock.elapsedTime * 2) * 0.02;
    }

    if (skaterGroupRef.current) {
      state.camera.position.x = skaterGroupRef.current.position.x - 3;
      state.camera.lookAt(skaterGroupRef.current.position.x + 2, 1, 0);
    }
  });

  const surfaceColor = SURFACE_COLORS[surface] || SURFACE_COLORS.ice;
  const stopDist = Math.ceil(simResult?.stopping_distance_m || 30);
  const markers = [];
  for (let i = 0; i <= stopDist + 5; i += 5) {
    markers.push(i);
  }

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={0.8} />

      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, 0, 0]}>
        <planeGeometry args={[100, 8]} />
        <meshStandardMaterial color={surfaceColor} roughness={0.7} metalness={0.1} />
      </mesh>
      
      <gridHelper args={[100, 100, '#000', '#222']} position={[20, 0.01, 0]} />

      {/* Distance markers */}
      {markers.map(x => (
        <group key={x} position={[x, 0, -4]}>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 1, 8]} />
            <meshStandardMaterial color="#374151" />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#14B8A6" />
          </mesh>
          <Html position={[0, 1.5, 0]} center>
            <div style={{ color: '#fff', fontSize: '0.8rem', background: '#0008', padding: '2px 4px', borderRadius: '4px' }}>
              {x}m
            </div>
          </Html>
        </group>
      ))}

      {/* Stopping Distance Marker */}
      {simResult && (
        <mesh position={[simResult.stopping_distance_m, 1, 0]}>
          <planeGeometry args={[0.05, 2]} />
          <meshBasicMaterial color="#F59E0B" side={THREE.DoubleSide} transparent opacity={0.7} />
          <Html position={[0, 1.2, 0]} center>
            <div style={{ color: '#F59E0B', fontWeight: 'bold', background: '#0008', padding: '4px 8px', borderRadius: '4px' }}>
              Stop ({simResult.stopping_distance_m.toFixed(1)}m)
            </div>
          </Html>
        </mesh>
      )}

      <Trail positions={trail} />

      {/* Skater */}
      <group ref={skaterGroupRef} position={[0, 0.5, 0]}>
        {/* Body */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.4, 0.8, 0.3]} />
          <meshStandardMaterial color="#8B5CF6" />
        </mesh>
        {/* Head */}
        <mesh position={[0, 0.6, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial color="#FCD34D" />
        </mesh>
        {/* Skates */}
        <mesh position={[0, -0.45, -0.1]}>
          <boxGeometry args={[0.35, 0.05, 0.08]} />
          <meshStandardMaterial color="#E5E7EB" />
        </mesh>
        <mesh position={[0, -0.45, 0.1]}>
          <boxGeometry args={[0.35, 0.05, 0.08]} />
          <meshStandardMaterial color="#E5E7EB" />
        </mesh>

        {/* Force Arrows */}
        {showForces && (
          <group position={[0, 0, 0]}>
            {/* Weight */}
            <ArrowMesh from={[0, 0, 0]} to={[0, -1.5, 0]} color="#F59E0B" label={`W = ${(massKg * 9.81).toFixed(0)} N`} />
            {/* Normal */}
            <ArrowMesh from={[0, 0, 0]} to={[0, 1.5, 0]} color="#10B981" label={`N = ${(massKg * 9.81).toFixed(0)} N`} />
            {/* Friction (only point backward when moving/animating or simply show proportional if simResult available) */}
            {simResult && (
              <ArrowMesh 
                from={[0, 0, 0]} 
                to={[-1.5 * (simResult.friction_force_n / 500), 0, 0]} 
                color="#EF4444" 
                label={`f = ${simResult.friction_force_n.toFixed(0)} N`} 
              />
            )}
          </group>
        )}
      </group>
    </>
  );
}

export default function SkatingScene(props) {
  return (
    <div style={{ width: '100%', height: '480px', background: '#0B0E14' }}>
      <Canvas camera={{ position: [-3, 3, 8], fov: 45 }}>
        <OrbitControls enablePan={false} enableZoom={true} />
        <SceneContents {...props} />
      </Canvas>
    </div>
  );
}
