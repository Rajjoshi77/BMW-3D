'use client';

import { useMemo, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { Sky, Environment } from '@react-three/drei';

export default function HighwayEnvironment({ preset }: { preset: string }) {
  // Generate random tree positions along the sides of the massive highway
  const treeCount = 1000;
  const treePositions = useMemo(() => {
    const positions = new Float32Array(treeCount * 3);
    const scales = new Float32Array(treeCount);
    for (let i = 0; i < treeCount; i++) {
      // Place trees randomly along Z axis (length of the road)
      const z = (Math.random() - 0.5) * 8000;
      
      // Place trees on either the left (-X) or right (+X) side of the road
      const side = Math.random() > 0.5 ? 1 : -1;
      // Keep them off the road (road is width ~20, so trees start at X=15 to X=100)
      const x = side * (15 + Math.random() * 85);
      
      positions[i * 3] = x;
      positions[i * 3 + 1] = 0; // Ground level
      positions[i * 3 + 2] = z;
      
      scales[i] = 1 + Math.random() * 2; // Random height/scale for trees
    }
    return { positions, scales };
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const meshRef = useRef<THREE.InstancedMesh>(null);

  // Apply positions to the instanced mesh
  useLayoutEffect(() => {
    if (meshRef.current) {
      for (let i = 0; i < treeCount; i++) {
        dummy.position.set(treePositions.positions[i * 3], 5 * treePositions.scales[i], treePositions.positions[i * 3 + 2]);
        dummy.scale.setScalar(treePositions.scales[i]);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
      }
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [dummy, treePositions]);

  return (
    <>
      {/* 
        The Sky / Atmosphere 
      */}
      {preset === 'Night' ? (
        <>
          <ambientLight intensity={0.1} color="#0a1a3a" />
          <Environment preset="night" />
        </>
      ) : preset === 'Golden Hour' ? (
        <>
          <Sky sunPosition={[100, 10, -100]} turbidity={10} rayleigh={3} mieCoefficient={0.005} mieDirectionalG={0.7} />
          <directionalLight castShadow position={[100, 10, -100]} intensity={2} color="#ff9e00" />
          <ambientLight intensity={0.4} color="#ffa500" />
          <Environment preset="sunset" />
        </>
      ) : (
        <>
          <Sky sunPosition={[100, 50, 100]} turbidity={0.1} rayleigh={0.5} mieCoefficient={0.005} mieDirectionalG={0.8} />
          <directionalLight castShadow position={[100, 50, 100]} intensity={2.5} color="#ffffff" shadow-bias={-0.0001} shadow-mapSize={[2048, 2048]} />
          <ambientLight intensity={0.6} color="#ffffff" />
          <Environment preset="city" />
        </>
      )}

      {/* 
        The Asphalt Highway
      */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        {/* Massive plane for the road: 40 units wide, 10000 units long */}
        <planeGeometry args={[40, 10000]} />
        <meshStandardMaterial color="#222222" roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Road lines (Center dashed line) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[0.5, 10000]} />
        <meshStandardMaterial color="#dddddd" roughness={1} metalness={0} />
      </mesh>

      {/* 
        The Grass / Terrain beyond the road
      */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        {/* Massive plane for the grass/ground */}
        <planeGeometry args={[1000, 10000]} />
        <meshStandardMaterial color="#1a3b1a" roughness={1} metalness={0} />
      </mesh>

      {/* 
        Instanced Trees Forest
      */}
      <instancedMesh ref={meshRef} args={[undefined, undefined, treeCount]} castShadow receiveShadow>
        {/* Using a simple cone to represent pine trees for performance */}
        <coneGeometry args={[2, 10, 8]} />
        <meshStandardMaterial color="#0b2b0b" roughness={0.9} />
      </instancedMesh>
    </>
  );
}
