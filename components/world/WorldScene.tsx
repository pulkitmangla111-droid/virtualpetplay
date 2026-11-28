'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Cloud as DreiCloud } from '@react-three/drei';
import Pet3DModel from '@/components/pets/Pet3DModel';
import type { PetAppearance, Species } from '@/lib/types';
type WorldLocation = 'home' | 'park' | 'garden' | 'playArea' | 'adventure';

const LOCATION_THEMES: Record<WorldLocation, { sky: string; ground: string; prop: string; accent: string }> = {
  home: { sky: '#cfe8f7', ground: '#a3d9a5', prop: '#f4a261', accent: '#e76f51' },
  park: { sky: '#bfe3f0', ground: '#8fd18f', prop: '#6c8f4f', accent: '#5777ba' },
  garden: { sky: '#d9f0e5', ground: '#9ed9a0', prop: '#e26d9c', accent: '#7bb662' },
  playArea: { sky: '#cfe3fa', ground: '#f2c94c', prop: '#eb5757', accent: '#2f80ed' },
  adventure: { sky: '#3b3663', ground: '#6c5b7b', prop: '#c06c84', accent: '#f67280' },
};

function Tree({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 0.8, 8]} />
        <meshStandardMaterial color="#8b5a2b" />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.55, 16, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function Ball({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[0.22, 20, 20]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function Flower({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
        <meshStandardMaterial color="#4a7c3f" />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function TreasureChest({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[0.6, 0.4, 0.45]} />
        <meshStandardMaterial color="#8b5a2b" />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.62, 0.12, 0.47]} />
        <meshStandardMaterial color="#6b4423" />
      </mesh>
      <mesh position={[0, 0.35, 0.23]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#f6c445" metalness={0.7} />
      </mesh>
    </group>
  );
}

export default function WorldScene({
  location,
  appearance,
  species,
  mood,
}: {
  location: WorldLocation;
  appearance: PetAppearance;
  species: Species;
  mood: 'idle' | 'happy' | 'sleepy';
}) {
  const theme = LOCATION_THEMES[location];
  const dark = location === 'adventure';

  const trees: [number, number, number][] = [];
  for (let i = 0; i < (location === 'home' ? 3 : 6); i++) {
    const angle = (i / 6) * Math.PI * 2;
    const radius = 4 + (i % 2);
    trees.push([Math.cos(angle) * radius, 0, Math.sin(angle) * radius]);
  }
  const flowers: [number, number, number][] = [];
  for (let i = 0; i < 10; i++) {
    flowers.push([(Math.random() - 0.5) * 7, 0, (Math.random() - 0.5) * 7]);
  }

  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [3.2, 2.4, 4.4], fov: 42 }} gl={{ antialias: true }}>
      <Suspense fallback={null}>
        <color attach="background" args={[theme.sky]} />
        <fog attach="fog" args={[theme.sky, 12, 26]} />
        <hemisphereLight args={[theme.sky, theme.ground, dark ? 0.6 : 0.9]} />
        <directionalLight position={[5, 8, 5]} intensity={dark ? 0.5 : 1.2} castShadow shadow-mapSize={[1024, 1024]} />

        {/* ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[10, 48]} />
          <meshStandardMaterial color={theme.ground} />
        </mesh>

        {location === 'home' && (
          <group position={[-3, 0, -2]}>
            <mesh position={[0, 0.7, 0]}>
              <boxGeometry args={[1.6, 1.4, 1.4]} />
              <meshStandardMaterial color={theme.prop} />
            </mesh>
            <mesh position={[0, 1.7, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[1.2, 0.8, 4]} />
              <meshStandardMaterial color={theme.accent} />
            </mesh>
          </group>
        )}
        {(location === 'park' || location === 'garden' || location === 'adventure') &&
          trees.map((p, i) => <Tree key={i} position={p} color={theme.prop} />)}
        {location === 'garden' && flowers.map((p, i) => <Flower key={i} position={p} color={theme.prop} />)}
        {location === 'playArea' && (
          <group>
            <Ball position={[2.2, 0.25, 1]} color={theme.accent} />
            <Ball position={[-2, 0.25, -1.4]} color={theme.prop} />
          </group>
        )}
        {location === 'adventure' && (
          <group>
            <TreasureChest position={[2, 0, 1.5]} />
            <TreasureChest position={[-2.5, 0, -2]} />
            <pointLight position={[0, 2, 0]} intensity={0.8} color="#c06c84" distance={12} />
          </group>
        )}

        <Pet3DModel appearance={appearance} species={species} mood={mood} position={[0, 0, 0]} />

        <OrbitControls target={[0, 0.4, 0]} maxPolarAngle={Math.PI / 2.1} minDistance={2.5} maxDistance={10} />
      </Suspense>
    </Canvas>
  );
}