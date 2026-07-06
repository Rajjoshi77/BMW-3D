'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial, Environment, SpotLight, RectAreaLight } from '@react-three/drei';
import * as THREE from 'three';
import { EffectComposer, Bloom, N8AO } from '@react-three/postprocessing';

export default function GarageEnvironment({ preset = 'Studio' }: { preset?: string }) {
  const platformRef = useRef<THREE.Group>(null);

  // Slowly rotate the platform
  useFrame((state, delta) => {
    if (platformRef.current) {
      platformRef.current.rotation.y += delta * 0.1;
    }
  });

  return (
    <>
      {/* 
        Ultra-realistic polished concrete floor using MeshReflectorMaterial 
      */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[200, 200]} />
        <MeshReflectorMaterial
          blur={[0, 0]}
          resolution={2048}
          mixBlur={0}
          mixStrength={15}
          roughness={0.2}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#151515"
          metalness={0.6}
          mirror={0.8}
        />
      </mesh>

      {/* 
        Lighting Presets 
      */}
      {preset === 'Studio' && (
        <>
          <ambientLight intensity={0.5} />
          <rectAreaLight width={10} height={10} intensity={2} color="#ffffff" position={[0, 5, 0]} rotation={[-Math.PI / 2, 0, 0]} />
          <SpotLight position={[5, 4, 5]} angle={0.5} penumbra={0.5} intensity={10} castShadow color="#ffffff" />
          <SpotLight position={[-5, 4, -5]} angle={0.5} penumbra={0.5} intensity={10} castShadow color="#ffffff" />
          <Environment preset="studio" />
        </>
      )}

      {preset === 'Night' && (
        <>
          <ambientLight intensity={0.1} color="#051024" />
          <SpotLight position={[0, 5, 0]} angle={0.6} penumbra={1} intensity={5} castShadow color="#1C69D4" />
          <Environment preset="night" />
        </>
      )}

      {preset === 'Golden Hour' && (
        <>
          <ambientLight intensity={0.3} color="#ffa500" />
          <SpotLight position={[6, 3, -6]} angle={0.8} penumbra={0.2} intensity={15} castShadow color="#ff7b00" />
          <Environment preset="sunset" />
        </>
      )}

      {preset === 'Motorsport' && (
        <>
          <ambientLight intensity={0.2} color="#ffffff" />
          <SpotLight position={[0, 5, 0]} angle={0.8} penumbra={0.5} intensity={10} castShadow color="#ff0000" />
          <Environment preset="city" />
        </>
      )}
    </>
  );
}
