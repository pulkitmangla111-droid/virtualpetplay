'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { type PetAppearance, type Species } from '@/lib/types';
import FurCoat from './FurCoat';

function shade(hex: string, amt: number): string {
  const c = new THREE.Color(hex);
  const f = 1 + amt;
  return '#' + new THREE.Color(Math.min(1, c.r * f), Math.min(1, c.g * f), Math.min(1, c.b * f)).getHexString();
}

function mix(hex: string, target: string, t: number): string {
  const a = new THREE.Color(hex);
  const b = new THREE.Color(target);
  return '#' + a.clone().lerp(b, t).getHexString();
}

function Eyes({ eyeColor, happy }: { eyeColor: string; happy: boolean }) {
  return (
    <group>
      <mesh position={[-0.16, 0.05, 0.46]}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
      <mesh position={[-0.16, 0.05, 0.51]}>
        <sphereGeometry args={[0.048, 16, 16]} />
        <meshStandardMaterial color={eyeColor} roughness={0.2} />
      </mesh>
      <mesh position={[-0.175, 0.065, 0.545]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.16, 0.05, 0.46]}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
      <mesh position={[0.16, 0.05, 0.51]}>
        <sphereGeometry args={[0.048, 16, 16]} />
        <meshStandardMaterial color={eyeColor} roughness={0.2} />
      </mesh>
      <mesh position={[0.145, 0.065, 0.545]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {happy && (
        <>
          <mesh position={[-0.16, -0.02, 0.5]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.1, 0.012, 0.01]} />
            <meshBasicMaterial color={eyeColor} />
          </mesh>
          <mesh position={[0.16, -0.02, 0.5]} rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.1, 0.012, 0.01]} />
            <meshBasicMaterial color={eyeColor} />
          </mesh>
        </>
      )}
    </group>
  );
}

function Muzzle({ body }: { body: string }) {
  return (
    <group position={[0, -0.09, 0.42]}>
      <mesh>
        <sphereGeometry args={[0.14, 20, 20]} />
        <meshStandardMaterial color={mix(body, '#ffffff', 0.55)} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.02, 0.12]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#2b2b2b" roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.045, 0.09]} rotation={[0.35, 0, 0]}>
        <torusGeometry args={[0.045, 0.012, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#2b2b2b" />
      </mesh>
    </group>
  );
}

function Ears({ appearance, species }: { appearance: PetAppearance; species: Species }) {
  const mat = <meshStandardMaterial color={appearance.bodyColor} roughness={0.85} />;
  const innerMat = <meshStandardMaterial color={mix(appearance.bodyColor, '#e58a8a', 0.45)} roughness={0.9} />;
  if (species === 'rabbit') {
    return (
      <group position={[0, 0.42, 0]}>
        {[-1, 1].map((s) => (
          <group key={s} position={[0.09 * s, 0.12, 0]} rotation={[0, 0, -0.18 * s]}>
            <mesh position={[0, 0.18, 0]}>
              <capsuleGeometry args={[0.055, 0.28, 4, 12]} />
              {mat}
            </mesh>
            <mesh position={[0, 0.18, 0.03]} scale={[0.6, 1, 0.5]}>
              <capsuleGeometry args={[0.055, 0.24, 4, 12]} />
              {innerMat}
            </mesh>
          </group>
        ))}
      </group>
    );
  }
  if (species === 'cat' || appearance.earStyle === 'pointed') {
    return (
      <group position={[0, 0.33, 0]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.17 * s, 0.05, 0]} rotation={[0, 0, -0.35 * s]}>
            <coneGeometry args={[0.09, 0.2, 4]} />
            {mat}
          </mesh>
        ))}
      </group>
    );
  }
  if (appearance.earStyle === 'floppy') {
    return (
      <group position={[0, 0.3, 0]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.24 * s, -0.06, 0.03]} rotation={[0, 0, 0.5 * s]} scale={[0.6, 1.6, 0.4]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            {mat}
          </mesh>
        ))}
      </group>
    );
  }
  return (
    <group position={[0, 0.32, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.18 * s, 0.02, 0]} scale={[1, 0.75, 0.6]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          {mat}
        </mesh>
      ))}
    </group>
  );
}

function Pattern({ appearance }: { appearance: PetAppearance }) {
  const { pattern, patternColor } = appearance;
  if (pattern === 'none') return null;
  const mat = <meshStandardMaterial color={patternColor} roughness={0.9} />;
  return (
    <group>
      {pattern === 'spots' &&
        [[-0.25, 0.05, 0.28], [0.2, -0.1, 0.3], [-0.05, -0.25, 0.32], [0.3, 0.15, 0.24]].map((p, i) => (
          <mesh key={i} position={[p[0], p[1], p[2]]} scale={[1, 1, 0.35]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            {mat}
          </mesh>
        ))}
      {pattern === 'patches' && (
        <>
          <mesh position={[-0.22, 0.1, 0.26]} scale={[1.4, 1, 0.4]}>
            <sphereGeometry args={[0.13, 12, 12]} />
            {mat}
          </mesh>
          <mesh position={[0.24, -0.05, 0.28]} scale={[1.2, 0.9, 0.4]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            {mat}
          </mesh>
        </>
      )}
      {pattern === 'tuxedo' && (
        <mesh position={[0, -0.18, 0.28]} scale={[1.5, 1, 0.4]}>
          <sphereGeometry args={[0.2, 14, 14]} />
          <meshStandardMaterial color={appearance.secondaryColor} roughness={0.9} />
        </mesh>
      )}
      {pattern === 'mask' && (
        <mesh position={[0, 0.08, 0.44]} scale={[1.3, 0.8, 0.4]}>
          <sphereGeometry args={[0.22, 14, 14]} />
          {mat}
        </mesh>
      )}
    </group>
  );
}

function Legs({ body, hasLegs }: { body: string; hasLegs: boolean }) {
  if (!hasLegs) return null;
  const mat = <meshStandardMaterial color={body} roughness={0.85} />;
  return (
    <group position={[0, -0.52, 0]}>
      {[[-0.2, -0.14], [0.2, -0.14], [-0.2, 0.16], [0.2, 0.16]].map((p, i) => (
        <mesh key={i} position={[p[0], -0.09, p[1]]}>
          <capsuleGeometry args={[0.065, 0.16, 4, 10]} />
          {mat}
        </mesh>
      ))}
    </group>
  );
}

function Tail({ appearance, species }: { appearance: PetAppearance; species: Species }) {
  if (species === 'fish' || species === 'turtle' || species === 'bird') return null;
  const mat = <meshStandardMaterial color={appearance.bodyColor} roughness={0.85} />;
  if (appearance.tailStyle === 'curly') {
    return (
      <mesh position={[0, -0.05, -0.48]} rotation={[1.2, 0, 0.4]}>
        <torusGeometry args={[0.13, 0.05, 8, 20]} />
        {mat}
      </mesh>
    );
  }
  if (appearance.tailStyle === 'short') {
    return (
      <mesh position={[0, -0.1, -0.5]} scale={[1, 1, 0.7]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        {mat}
      </mesh>
    );
  }
  return (
    <mesh position={[0, 0.02, -0.5]} rotation={[0.7, 0, 0]}>
      <capsuleGeometry args={[0.07, 0.24, 4, 10]} />
      {mat}
    </mesh>
  );
}

function Accessory3D({ appearance }: { appearance: PetAppearance }) {
  const c = appearance.accessoryColor;
  const mat = <meshStandardMaterial color={c} roughness={0.5} metalness={0.1} />;
  switch (appearance.accessory) {
    case 'collar':
      return (
        <group position={[0, 0.02, 0.02]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.33, 0.045, 10, 32]} />
            {mat}
          </mesh>
          <mesh position={[0, -0.04, 0.34]}>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshStandardMaterial color="#f6c445" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>
      );
    case 'hat':
      return (
        <group position={[0, 0.42, 0]}>
          <mesh>
            <cylinderGeometry args={[0.3, 0.3, 0.03, 24]} />
            {mat}
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.17, 0.18, 0.22, 24]} />
            {mat}
          </mesh>
        </group>
      );
    case 'bow':
      return (
        <group position={[-0.26, 0.32, 0.15]} rotation={[0, 0, 0.4]}>
          <mesh rotation={[0, 0, Math.PI / 4]} scale={[1, 0.55, 0.5]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            {mat}
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]} scale={[1, 0.55, 0.5]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            {mat}
          </mesh>
          <mesh>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color={shade(c, 0.25)} roughness={0.5} />
          </mesh>
        </group>
      );
    case 'glasses':
      return (
        <group position={[0, 0.05, 0.46]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0.16 * s, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.085, 0.014, 8, 24]} />
              <meshStandardMaterial color="#333" metalness={0.4} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.09, 0.012, 0.012]} />
            <meshStandardMaterial color="#333" />
          </mesh>
        </group>
      );
    case 'bandana':
      return (
        <group position={[0, -0.05, 0.05]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.3, 0.18, 20, 1, true]} />
            {mat}
          </mesh>
        </group>
      );
    default:
      return null;
  }
}

export default function Pet3DModel({ appearance, species, mood = 'idle', interactive = false, position = [0,0,0] }: { appearance: PetAppearance; species: Species; mood?: 'idle' | 'happy' | 'sleepy'; interactive?: boolean; position?: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const [jumping, setJumping] = useState(false);

  const body = appearance.style === 'realistic' ? mix(appearance.bodyColor, '#b8a89a', 0.25) : appearance.bodyColor;
  const isAquatic = species === 'fish';
  const isBird = species === 'bird';
  const isTurtle = species === 'turtle';

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    if (mood === 'sleepy') {
      group.current.position.y = Math.sin(t * 0.8) * 0.015;
      group.current.rotation.z = Math.sin(t * 0.5) * 0.01;
    } else {
      group.current.position.y = Math.abs(Math.sin(t * (mood === 'happy' ? 4 : 2))) * (mood === 'happy' ? 0.14 : 0.05);
      group.current.rotation.z = Math.sin(t * 1.2) * 0.02;
    }
    if (jumping) {
      group.current.position.y += Math.abs(Math.sin(t * 6)) * 0.35;
    }
  });

  const handleClick = () => {
    if (!interactive) return;
    setJumping(true);
    setTimeout(() => setJumping(false), 800);
  };

  return (
    <group ref={group} position={position} onClick={handleClick} scale={species === 'fish' ? [0.9, 0.9, 0.9] : 1}>
      {/* main body */}
      <mesh position={[0, -0.22, 0]} scale={[1, 0.82, 1.15]} castShadow>
        <sphereGeometry args={[0.42, 32, 32]} />
        <meshStandardMaterial color={body} roughness={appearance.style === 'plush' ? 1 : 0.75} />
      </mesh>
      {appearance.style === 'realistic' && <FurCoat center={[0, -0.22, 0]} radii={[0.42, 0.344, 0.483]} color={body} count={380} />}
      {/* belly */}
      {species !== 'turtle' && species !== 'bird' && species !== 'hamster' && species !== 'guinea_pig' && (
        <mesh position={[0, -0.28, 0.28]} scale={[0.8, 0.6, 0.4]}>
          <sphereGeometry args={[0.28, 20, 20]} />
          <meshStandardMaterial color={mix(body, '#ffffff', 0.55)} roughness={0.9} />
        </mesh>
      )}
      {/* head */}
      <mesh position={[0, 0.16, 0.12]} scale={[1, 0.95, 0.95]} castShadow>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color={body} roughness={appearance.style === 'plush' ? 1 : 0.75} />
      </mesh>
      {appearance.style === 'realistic' && <FurCoat center={[0, 0.16, 0.12]} radii={[0.3, 0.285, 0.285]} color={body} count={220} />}
      <Eyes eyeColor={appearance.eyeColor} happy={mood === 'happy'} />
      {!isBird && <Muzzle body={body} />}
      <Ears appearance={appearance} species={species} />
      <Legs body={body} hasLegs={!isAquatic && !isBird} />
      <Tail appearance={appearance} species={species} />
      <Pattern appearance={appearance} />
      <Accessory3D appearance={appearance} />

      {/* species specifics */}
      {isBird && (
        <group>
          <mesh position={[0, 0.08, 0.42]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.055, 0.14, 12]} />
            <meshStandardMaterial color="#f2a93b" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.3, -0.05]} scale={[1, 1.3, 1.1]}>
            <sphereGeometry args={[0.26, 20, 20]} />
            <meshStandardMaterial color={mix(appearance.bodyColor, appearance.secondaryColor, 0.35)} roughness={0.8} />
          </mesh>
        </group>
      )}
      {isTurtle && (
        <mesh position={[0, -0.1, -0.05]} scale={[1.15, 0.75, 1.2]}>
          <sphereGeometry args={[0.38, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={appearance.secondaryColor} roughness={0.6} />
        </mesh>
      )}
      {isAquatic && (
        <group>
          <mesh position={[0, 0.05, -0.5]} scale={[0.7, 1, 0.3]}>
            <sphereGeometry args={[0.22, 14, 14]} />
            <meshStandardMaterial color={mix(appearance.bodyColor, appearance.secondaryColor, 0.5)} roughness={0.6} transparent opacity={0.95} />
          </mesh>
          <mesh position={[0.3, -0.05, 0]} rotation={[0.4, 0, 0.6]} scale={[0.5, 1, 0.25]}>
            <sphereGeometry args={[0.22, 14, 14]} />
            <meshStandardMaterial color={mix(appearance.bodyColor, appearance.secondaryColor, 0.5)} roughness={0.6} transparent opacity={0.95} />
          </mesh>
        </group>
      )}
      {appearance.style === 'fantasy' && (
        <group position={[0, 0.45, 0]}>
          <mesh rotation={[Math.PI / 2.4, 0, 0.5]}>
            <coneGeometry args={[0.02, 0.18, 6]} />
            <meshStandardMaterial color="#f6d468" emissive="#f6d468" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
}

