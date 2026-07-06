'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, PresentationControls, Stage, Float, Environment } from '@react-three/drei';
import { Suspense, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import StorySection from '@/components/StorySection';

import { useGLTF } from '@react-three/drei';

function CinematicCar() {
  const group = useRef<THREE.Group>(null);
  const headlightsRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF('/bmw-model/scene.gltf');
  
  // Modify the materials to make it Matte Black
  useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          // Find body material and paint it black
          const meshName = mesh.name.toLowerCase();
          const matName = (mesh.material as THREE.Material).name ? (mesh.material as THREE.Material).name.toLowerCase() : '';
          if (matName === 'material_692') {
            mesh.material = new THREE.MeshStandardMaterial({
              name: 'Material_692',
              color: '#111111',
              roughness: 0.2,
              metalness: 0.8
            });
          }
        }
      }
    });
  }, [scene]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    
    // Headlights turn on between 2s and 3s
    if (headlightsRef.current) {
      const headlightsOn = THREE.MathUtils.clamp((t - 2) / 1, 0, 1);
      headlightsRef.current.children.forEach((light) => {
        if (light.type === 'SpotLight') {
          (light as THREE.SpotLight).intensity = headlightsOn * 50;
        }
      });
    }

    // Car rotates between 4s and 8s
    if (group.current) {
      if (t > 4) {
        // Slow continuous rotation after 4s
        const rotationAmount = (t - 4) * 0.1;
        group.current.rotation.y = rotationAmount;
      }

      // Engine Start Shake (5s to 6.5s)
      if (t > 5 && t < 6.5) {
        const shakeIntensity = Math.max(0, 1 - (t - 5) / 1.5) * 0.02;
        group.current.position.x = (Math.random() - 0.5) * shakeIntensity;
        group.current.position.y = -0.2 + (Math.random() - 0.5) * shakeIntensity;
      } else {
        group.current.position.x = 0;
        group.current.position.y = -0.2;
      }
    }
  });

  return (
    <group ref={group}>
      <primitive object={scene} scale={1.5} position={[0, -0.2, 0]} rotation={[0, Math.PI, 0]} />
      {/* Headlights */}
      <group ref={headlightsRef} position={[0, 0.5, 2]}>
        <spotLight position={[-0.7, 0, 0]} angle={0.5} penumbra={0.5} intensity={0} distance={20} color="#ffffff" castShadow />
        <spotLight position={[0.7, 0, 0]} angle={0.5} penumbra={0.5} intensity={0} distance={20} color="#ffffff" castShadow />
      </group>
    </group>
  );
}

function CinematicEnvironment() {
  const { scene } = useThree();
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  
  useEffect(() => {
    scene.fog = new THREE.FogExp2('#000000', 0);
  }, [scene]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    
    // Fog appears between 3s and 5s
    if (scene.fog) {
      const fogDensity = THREE.MathUtils.clamp((t - 3) / 2, 0, 1) * 0.05;
      (scene.fog as THREE.FogExp2).density = fogDensity;
      
      // Fog turns slightly blue after 6s
      if (t > 6) {
        const blueMix = THREE.MathUtils.clamp((t - 6) / 2, 0, 1);
        const fogColor = new THREE.Color('#000000').lerp(new THREE.Color('#051024'), blueMix);
        (scene.fog as THREE.FogExp2).color = fogColor;
        state.scene.background = fogColor;
      }
    }

    // Ambient light fades to blue between 6s and 8s
    if (ambientLightRef.current) {
      const blueIntensity = THREE.MathUtils.clamp((t - 6) / 2, 0, 1);
      ambientLightRef.current.intensity = blueIntensity * 2;
    }
  });

  return (
    <>
      <ambientLight ref={ambientLightRef} color="#1C69D4" intensity={0} />
      {/* Very faint base light just so it's not absolutely 0 initially if we wanted, but we want pitch black */}
      <directionalLight position={[5, 10, -5]} intensity={0.1} color="#ffffff" />
    </>
  );
}

export default function Home() {
  const [uiVisible, setUiVisible] = useState(false);

  useEffect(() => {
    // Show UI after 8.5 seconds
    const timer = setTimeout(() => {
      setUiVisible(true);
    }, 8500);

    // Play engine start sound at 5s to sync with visual shake
    let engineSound: HTMLAudioElement | null = null;
    let stopAudioTimer: NodeJS.Timeout;

    const audioTimer = setTimeout(() => {
      engineSound = new Audio('/sounds/mizanstock-bmw-xm-car-sound-2023-165995.mp3');
      engineSound.volume = 0.2; // Much lower volume
      engineSound.play().catch(e => console.log("Audio autoplay prevented by browser."));
      
      // Stop the audio after 8 seconds
      stopAudioTimer = setTimeout(() => {
        if (engineSound) {
          engineSound.pause();
        }
      }, 8000);
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearTimeout(audioTimer);
      clearTimeout(stopAudioTimer);
      if (engineSound) {
        engineSound.pause();
      }
    };
  }, []);

  return (
    <main className="relative w-full bg-black">
      {/* Fixed 3D Canvas Background */}
      <div className="fixed top-0 left-0 w-full h-screen z-0 pointer-events-auto">
        <Canvas shadows dpr={[1, 2]} className="w-full h-full">
          <PerspectiveCamera makeDefault position={[0, 2, 8]} fov={45} />
          <color attach="background" args={['#000000']} />
          
          <Suspense fallback={null}>
            <PresentationControls 
              speed={1.5} 
              global 
              zoom={0.7} 
              polar={[-0.1, Math.PI / 4]}
            >
              <CinematicEnvironment />
              {/* Note: We remove the predefined Stage/Environment to manually control lighting and darkness */}
              <Environment preset="city" background={false} environmentIntensity={0} />
              
              <CinematicCar />
            </PresentationControls>
          </Suspense>
        </Canvas>
      </div>

      {/* Scrolling Content - Only render when uiVisible is true */}
      <AnimatePresence>
        {uiVisible && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2 }}
            className="relative z-10 w-full pointer-events-none"
          >
            {/* Hero Section */}
            <section className="relative w-full h-screen flex flex-col justify-center items-center">
              <div className="text-center">
                <motion.h1 
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="text-8xl md:text-[10rem] font-bold text-white opacity-20 uppercase tracking-tighter"
                >
                  THE M4
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 1 }}
                  className="text-xl md:text-3xl text-gradient uppercase tracking-widest mt-4"
                >
                  Sheer Driving Pleasure
                </motion.p>
              </div>

              {/* Scroll Indicator */}
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
                <span className="text-white/50 text-xs uppercase tracking-widest">Discover</span>
                <motion.div 
                  animate={{ y: [0, 10, 0] }} 
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="w-px h-12 bg-gradient-to-b from-white to-transparent"
                />
              </div>
            </section>

            {/* Storytelling Sections */}
            <div className="bg-black/40 backdrop-blur-sm pointer-events-auto">
              <StorySection 
                subtitle="German Engineering"
                title="Precision In Every Detail"
                description="Experience the pinnacle of automotive engineering. Born on the Autobahn, designed for the world. The M4 Competition delivers uncompromising performance with a meticulously crafted TwinPower Turbo inline 6-cylinder engine."
                align="left"
              />
              <StorySection 
                subtitle="Performance"
                title="Adrenaline Redefined"
                description="0 to 100 km/h in breathtaking time. Advanced M xDrive and Adaptive M Suspension ensure that power is translated into pure, unadulterated motion on any road surface in India."
                align="right"
              />
              <StorySection 
                subtitle="Luxury & Technology"
                title="The Digital Cockpit"
                description="Step into the future with the BMW Curved Display and Operating System 8. Seamlessly integrated connectivity, premium materials, and ambient lighting create a luxurious sanctuary, even at high speeds."
                align="left"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
