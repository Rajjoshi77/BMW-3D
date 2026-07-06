'use client';

import { useParams, useRouter } from 'next/navigation';
import { bmwModels } from '@/lib/data';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera, PresentationControls, Environment, ContactShadows, Center, Float } from '@react-three/drei';
import { Suspense, useRef, useState } from 'react';
import * as THREE from 'three';
import TestDriveModal from '@/components/TestDriveModal';

import { useGLTF } from '@react-three/drei';

function ModelCarPlaceholder() {
  const group = useRef<THREE.Group>(null);
  const { scene } = useGLTF('/bmw-model/scene.gltf');

  // Modify the materials to make it Matte Black
  scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (mesh.material) {
        if (mesh.name.toLowerCase().includes('body') || (mesh.material as THREE.Material).name.toLowerCase().includes('body')) {
          mesh.material = new THREE.MeshStandardMaterial({
            color: '#111111',
            roughness: 0.2,
            metalness: 0.8
          });
        }
      }
    }
  });

  return (
    <group ref={group}>
      <primitive object={scene} scale={1.5} position={[0, -0.2, 0]} rotation={[0, Math.PI, 0]} />
    </group>
  );
}

export default function CarDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const car = bmwModels.find(m => m.id === id);

  if (!car) {
    return <div className="min-h-screen flex items-center justify-center bg-black text-white">Car not found.</div>;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* 3D Header Section */}
      <section className="relative w-full h-[60vh] md:h-[80vh] flex items-center bg-gradient-to-b from-zinc-900 to-black overflow-hidden pt-20">
        
        <div className="absolute inset-0 z-0">
          <Canvas shadows dpr={[1, 2]}>
            <PerspectiveCamera makeDefault position={[5, 2, 5]} fov={45} />
            <Suspense fallback={null}>
              <PresentationControls speed={1.5} global zoom={0.8} polar={[-0.1, Math.PI / 4]}>
                <Environment preset="city" />
                <Center>
                  <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.2}>
                    <ModelCarPlaceholder />
                  </Float>
                </Center>
                <ContactShadows position={[0, -1, 0]} opacity={0.8} blur={2} scale={10} far={10} />
              </PresentationControls>
            </Suspense>
          </Canvas>
        </div>

        <div className="relative z-10 w-full px-10 md:px-32 pointer-events-none mt-auto pb-10">
          <button 
            onClick={() => router.back()} 
            className="pointer-events-auto text-sm uppercase tracking-widest mb-6 text-gray-400 hover:text-white transition-colors"
          >
            &larr; Back to Models
          </button>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between items-end">
            <div>
              <h2 className="text-bmw-blue uppercase tracking-widest text-sm font-semibold">{car.category}</h2>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mt-2">{car.name}</h1>
            </div>
            <div className="text-right mt-6 md:mt-0">
              <p className="text-gray-400 text-sm tracking-widest uppercase">Starting from</p>
              <p className="text-3xl font-semibold">{car.price}</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Specifications Grid */}
      <section className="px-10 md:px-32 py-20 bg-black">
        <h3 className="text-2xl font-bold tracking-tight mb-10 border-b border-white/10 pb-4">Technical Specifications</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <p className="text-gray-500 uppercase tracking-widest text-xs mb-2">Engine</p>
            <p className="text-xl font-medium">{car.engine}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
            <p className="text-gray-500 uppercase tracking-widest text-xs mb-2">Power</p>
            <p className="text-xl font-medium">{car.power}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
            <p className="text-gray-500 uppercase tracking-widest text-xs mb-2">0-100 km/h</p>
            <p className="text-xl font-medium">{car.acceleration}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }}>
            <p className="text-gray-500 uppercase tracking-widest text-xs mb-2">Top Speed</p>
            <p className="text-xl font-medium">{car.topSpeed}</p>
          </motion.div>
        </div>
      </section>

      {/* Action Buttons */}
      <section className="px-10 md:px-32 py-20 flex justify-center gap-6 border-t border-white/5">
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-8 py-4 bg-white text-black font-bold uppercase tracking-widest text-sm hover:bg-gray-200 transition-colors w-full md:w-auto"
        >
          Book Test Drive
        </button>
        <button 
          onClick={() => router.push('/configure')}
          className="px-8 py-4 bg-transparent border border-white text-white font-bold uppercase tracking-widest text-sm hover:bg-white hover:text-black transition-colors w-full md:w-auto"
        >
          Configure
        </button>
      </section>

      <TestDriveModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        carName={car.name} 
      />
    </div>
  );
}
