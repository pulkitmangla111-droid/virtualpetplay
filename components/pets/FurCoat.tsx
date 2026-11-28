'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

type Props = { center: [number, number, number]; radii: [number, number, number]; color: string; count?: number };

/** Lightweight instanced coat fibres. A fixed seed keeps the coat stable between renders. */
export default function FurCoat({ center, radii, color, count = 420 }: Props) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const transforms = useMemo(() => {
    let seed = 73421;
    const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const dummy = new THREE.Object3D();
    const result: THREE.Matrix4[] = [];
    for (let i = 0; i < count; i++) {
      const y = random() * 2 - 1;
      const angle = random() * Math.PI * 2;
      const ring = Math.sqrt(1 - y * y);
      const normal = new THREE.Vector3(ring * Math.cos(angle), y, ring * Math.sin(angle));
      const point = new THREE.Vector3(center[0] + normal.x * radii[0], center[1] + normal.y * radii[1], center[2] + normal.z * radii[2]);
      dummy.position.copy(point);
      dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      const length = 0.018 + random() * 0.024;
      const width = 0.003 + random() * 0.002;
      dummy.scale.set(width, length, width);
      dummy.updateMatrix();
      result.push(dummy.matrix.clone());
    }
    return result;
  }, [center[0], center[1], center[2], radii[0], radii[1], radii[2], count]);

  useEffect(() => {
    if (!mesh.current) return;
    transforms.forEach((matrix, index) => mesh.current!.setMatrixAt(index, matrix));
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [transforms]);

  return <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
    <coneGeometry args={[1, 1, 3]} />
    <meshStandardMaterial color={color} roughness={1} />
  </instancedMesh>;
}
