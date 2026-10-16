import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

const LATTICE_COLORS = {
  corner: '#8B5CF6',
  fcc: '#A78BFA',
  bcc: '#F59E0B',
};

function getAtomRole(pos, scale, lattice) {
  const x = pos[0] / scale;
  const y = pos[1] / scale;
  const z = pos[2] / scale;

  const isInt = (v) => Math.abs(v - Math.round(v)) < 1e-4;
  const isHalfInt = (v) =>
    Math.abs((v % 1 + 1) % 1 - 0.5) < 1e-4;

  const xInt = isInt(x), yInt = isInt(y), zInt = isInt(z);
  const xH = isHalfInt(x), yH = isHalfInt(y), zH = isHalfInt(z);

  if (xInt && yInt && zInt) return 'corner';
  if (lattice === 'BCC' && xH && yH && zH) return 'bcc';
  if (lattice === 'FCC') {
    const halfCount = [xH, yH, zH].filter(Boolean).length;
    if (halfCount >= 2) return 'fcc';
  }
  return 'corner';
}

function AtomsGroup({ atoms, lattice, scale }) {
  const radius = Math.min(scale * 0.18, 0.35);
  return (
    <group key={lattice}>
      {atoms.map((atom, i) => {
        const role = getAtomRole(atom, scale, lattice);
        const color = LATTICE_COLORS[role];
        return (
          <mesh key={i} position={[atom[0], atom[1], atom[2]]}>
            <sphereGeometry args={[radius, 32, 32]} />
            <meshStandardMaterial color={color} roughness={0.25} metalness={0.45} />
          </mesh>
        );
      })}
    </group>
  );
}

function VoidsGroup({ scale, lattice, showVoids }) {
  if (!showVoids || lattice !== 'FCC') return null;

  const octVoids = [
    [0.5, 0.5, 0.5],
    [0.5, 0, 0], [0, 0.5, 0], [0, 0, 0.5],
    [0.5, 1, 0], [0.5, 0, 1], [1, 0.5, 0],
    [0, 0.5, 1], [1, 0, 0.5], [0, 1, 0.5],
    [0.5, 1, 1], [1, 0.5, 1], [1, 1, 0.5],
  ];

  const tetVoids = [
    [0.25, 0.25, 0.25], [0.75, 0.25, 0.25],
    [0.25, 0.75, 0.25], [0.75, 0.75, 0.25],
    [0.25, 0.25, 0.75], [0.75, 0.25, 0.75],
    [0.25, 0.75, 0.75], [0.75, 0.75, 0.75],
  ];

  const voidR = Math.min(scale * 0.09, 0.18);

  return (
    <group>
      {octVoids.map((v, i) => (
        <mesh key={`oct-${i}`} position={[v[0] * scale, v[1] * scale, v[2] * scale]}>
          <sphereGeometry args={[voidR * 1.2, 16, 16]} />
          <meshBasicMaterial color="#14B8A6" transparent opacity={0.5} />
        </mesh>
      ))}
      {tetVoids.map((v, i) => (
        <mesh key={`tet-${i}`} position={[v[0] * scale, v[1] * scale, v[2] * scale]}>
          <sphereGeometry args={[voidR, 16, 16]} />
          <meshBasicMaterial color="#2DD4BF" transparent opacity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function UnitCellEdges({ scale }) {
  const geometry = useMemo(() => {
    const s = scale;
    // 12 edges × 2 vertices each, as flat [x,y,z, x,y,z, ...] positions
    const edges = [
      // Bottom face
      0,0,0, s,0,0,   s,0,0, s,s,0,   s,s,0, 0,s,0,   0,s,0, 0,0,0,
      // Top face
      0,0,s, s,0,s,   s,0,s, s,s,s,   s,s,s, 0,s,s,   0,s,s, 0,0,s,
      // Vertical pillars
      0,0,0, 0,0,s,   s,0,0, s,0,s,   s,s,0, s,s,s,   0,s,0, 0,s,s,
    ];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(edges), 3));
    return geo;
  }, [scale]);

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#ffffff" transparent opacity={0.18} />
    </lineSegments>
  );
}

export default function LatticeViewer({ atoms, lattice, scale, showVoids }) {
  const centre = scale / 2;
  return (
    <div style={{ width: '100%', height: '480px' }}>
      <Canvas
        key={lattice}
        camera={{ position: [scale * 2.8, scale * 2.8, scale * 2.8], fov: 50 }}
        style={{ background: '#0B0E14', borderRadius: '12px', width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 10, 5]} intensity={1.4} />
        <pointLight position={[-4, -4, -4]} intensity={0.3} />
        <AtomsGroup atoms={atoms} lattice={lattice} scale={scale} />
        <VoidsGroup scale={scale} lattice={lattice} showVoids={showVoids} />
        <UnitCellEdges scale={scale} />
        <OrbitControls enableDamping dampingFactor={0.08} target={[centre, centre, centre]} />
      </Canvas>
    </div>
  );
}
