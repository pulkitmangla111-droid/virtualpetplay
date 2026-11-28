'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Float, OrbitControls } from '@react-three/drei';
import Pet3DModel from './Pet3DModel';
import { type PetAppearance, type Species } from '@/lib/types';

interface Pet3DProps {
  appearance: PetAppearance;
  species: Species;
  mood?: 'idle' | 'happy' | 'sleepy';
  interactive?: boolean;
  className?: string;
}

export default function Pet3D({ appearance, species, mood = 'idle', interactive = false, className }: Pet3DProps) {
  return (
    <div className={className} style={{ width: '100%', height: '100%' }}>
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0.6, 2.6], fov: 40 }} gl={{ alpha: true, antialias: true }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[3, 5, 3]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />
          <directionalLight position={[-3, 2, -2]} intensity={0.3} />
          <Float speed={2} rotationIntensity={0.15} floatIntensity={0.4}>
            <Pet3DModel appearance={appearance} species={species} mood={mood} interactive={interactive} />
          </Float>
          <ContactShadows position={[0, -0.75, 0]} opacity={0.3} scale={4} blur={2.4} far={1.5} />
          <Environment preset="sunset" />
          <OrbitControls enablePan={false} minDistance={1.8} maxDistance={4.5} autoRotate autoRotateSpeed={0.8} />
        </Suspense>
      </Canvas>
    </div>
  );
}
