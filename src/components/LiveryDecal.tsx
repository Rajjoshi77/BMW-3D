'use client';

import { useLoader } from '@react-three/fiber';
import { Decal } from '@react-three/drei';
import * as THREE from 'three';
import { DecalLayer } from '@/store/useLiveryStore';

export function LiveryDecal({ layer, meshRef }: { layer: DecalLayer, meshRef: React.MutableRefObject<THREE.Mesh | null> }) {
  if (!meshRef.current) return null;

  if (layer.textureUrl) {
    return <TexturedDecal layer={layer} meshRef={meshRef} />;
  }
  
  return <SolidDecal layer={layer} meshRef={meshRef} />;
}

function TexturedDecal({ layer, meshRef }: { layer: DecalLayer, meshRef: React.MutableRefObject<THREE.Mesh | null> }) {
  const texture = useLoader(THREE.TextureLoader, layer.textureUrl as string);

  return (
    <Decal
      mesh={meshRef}
      position={layer.position}
      rotation={layer.rotation}
      scale={layer.scale}
    >
      <meshStandardMaterial
        color={layer.color}
        map={texture}
        transparent
        opacity={layer.opacity}
        polygonOffset
        polygonOffsetFactor={-10}
        depthTest={true}
        depthWrite={false}
        roughness={
          layer.materialType === 'Gloss' ? 0.1 : 
          layer.materialType === 'Matte' ? 0.8 : 
          layer.materialType === 'Carbon' ? 0.4 : 0.3
        }
        metalness={
          layer.materialType === 'Chrome' ? 1 : 
          layer.materialType === 'Metallic' ? 0.8 : 
          layer.materialType === 'Carbon' ? 0.5 : 0.1
        }
      />
    </Decal>
  );
}

function SolidDecal({ layer, meshRef }: { layer: DecalLayer, meshRef: React.MutableRefObject<THREE.Mesh | null> }) {
  return (
    <Decal
      mesh={meshRef}
      position={layer.position}
      rotation={layer.rotation}
      scale={layer.scale}
    >
      <meshStandardMaterial
        color={layer.color}
        transparent
        opacity={layer.opacity}
        polygonOffset
        polygonOffsetFactor={-10}
        depthTest={true}
        depthWrite={false}
        roughness={
          layer.materialType === 'Gloss' ? 0.1 : 
          layer.materialType === 'Matte' ? 0.8 : 
          layer.materialType === 'Carbon' ? 0.4 : 0.3
        }
        metalness={
          layer.materialType === 'Chrome' ? 1 : 
          layer.materialType === 'Metallic' ? 0.8 : 
          layer.materialType === 'Carbon' ? 0.5 : 0.1
        }
      />
    </Decal>
  );
}
