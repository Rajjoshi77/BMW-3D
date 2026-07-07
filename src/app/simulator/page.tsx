'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, OrbitControls, useKeyboardControls, KeyboardControls } from '@react-three/drei';
import { Suspense, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import HighwayEnvironment from '@/components/HighwayEnvironment';
import AAACameraSystem, { CameraPreset, DriveSequenceState } from '@/components/AAACameraSystem';
import { motion, AnimatePresence } from 'framer-motion';

export const CAR_MODELS = [
  { id: 'm4', name: '2021 M4', color: '#1C69D4', topSpeed: 290, accel: 0.8, mode: 'SPORT PLUS', modelPath: '/2021-m4/scene.gltf', scale: 1.5, yOffset: 0, paintMaterial: 'Material_692' },
  { id: 'm2', name: 'M2 Coupe', color: '#114a2a', topSpeed: 305, accel: 0.9, mode: 'TRACK', modelPath: '/m2/scene.gltf', scale: 1.5, yOffset: 0.8, chaseCameraOffset: [0, 1.3, 3.8], chaseLookAt: [0, 0.8, 0], paintMaterial: 'MAT_LIVERY' },
  { id: '1m', name: '1M Coupe', color: '#ff6600', topSpeed: 270, accel: 0.7, mode: 'SPORT', modelPath: '/ac_bmw_1m/scene.gltf', scale: 1.1, yOffset: 0, rotationY: 0, paintMaterial: 'LIVREA' },
  { id: 'realistic', name: 'M5 Realistic', color: '#555555', topSpeed: 310, accel: 0.95, mode: 'TRACK', modelPath: '/realistic/scene.gltf', scale: 1.2, yOffset: 0, rotationY: 0, paintMaterial: 'BMW_M8RewardRecycled_2020Paint_Material' },
];

export const WHEEL_COLORS = [
  { id: 'silver', name: 'Silver Alloy', color: '#e0e0e0', metalness: 0.9, roughness: 0.1 },
  { id: 'black', name: 'Matte Black', color: '#111111', metalness: 0.8, roughness: 0.4 },
  { id: 'bronze', name: 'Satin Bronze', color: '#8a6240', metalness: 0.8, roughness: 0.3 },
  { id: 'gold', name: 'M Gold', color: '#d4af37', metalness: 0.9, roughness: 0.2 },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  'Rear Hero', 'Front Hero', 'Side Profile', 'Top View',
  'Cinematic Orbit', 'Free', 'Hood', 'Roof', 'Driver',
  'Passenger', 'Dashboard', 'Wheel', 'Drone', 'Chase',
  'Bumper', 'Exhaust'
];

function HybridCar({ car, wheelColor, suspensionHeight = 0, driveState, speedRef, carSpeedRef, mileageRef, orbitRef, carGroupRef }: any) {
  const { scene } = useGLTF(car.modelPath) as any;
  const [, get] = useKeyboardControls();

  const steering = useRef(0);
  const mileage = useRef(15420.0);

  useEffect(() => {
    scene.traverse((child: any) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const meshName = mesh.name.toLowerCase();
          const matName = (mesh.material as THREE.Material).name ? (mesh.material as THREE.Material).name.toLowerCase() : '';

          if (car.paintMaterial && matName === car.paintMaterial.toLowerCase()) {
            mesh.material = new THREE.MeshStandardMaterial({
              name: car.paintMaterial, color: car.color, roughness: 0.2, metalness: 0.8
            });
          }

          if (
            (meshName.includes('rim') || matName.includes('rim') || meshName.includes('alloy') || matName.includes('alloy'))
            && !meshName.includes('tire') && !matName.includes('tire')
            && !meshName.includes('rubber') && !matName.includes('rubber')
          ) {
            mesh.material = new THREE.MeshStandardMaterial({
              name: 'CustomWheelMat', color: wheelColor.color, metalness: wheelColor.metalness, roughness: wheelColor.roughness
            });
          }
        }
      }
    });
  }, [scene, car.color, wheelColor]);

  useFrame((state, delta) => {
    if (!carGroupRef.current) return;

    if (driveState === 'driving') {
      const keys = get();
      const maxSpeed = car.topSpeed / 3.6; // m/s
      if (keys.forward) carSpeedRef.current = THREE.MathUtils.lerp(carSpeedRef.current, maxSpeed, delta * car.accel);
      else if (keys.backward) carSpeedRef.current = THREE.MathUtils.lerp(carSpeedRef.current, -30, delta * 2);
      else carSpeedRef.current = THREE.MathUtils.lerp(carSpeedRef.current, 0, delta * 3);

      if (keys.left) steering.current = THREE.MathUtils.lerp(steering.current, 2, delta * 5);
      else if (keys.right) steering.current = THREE.MathUtils.lerp(steering.current, -2, delta * 5);
      else steering.current = THREE.MathUtils.lerp(steering.current, 0, delta * 10);

      const movement = carSpeedRef.current * delta;
      carGroupRef.current.translateZ(-movement);
      carGroupRef.current.rotateY(steering.current * delta * (carSpeedRef.current / 40));

      if (speedRef.current) speedRef.current.innerText = Math.abs(carSpeedRef.current * 3.6).toFixed(0);
      mileage.current += Math.abs(movement) / 1000;
      if (mileageRef.current) mileageRef.current.innerText = mileage.current.toFixed(1);
    } else {
      carSpeedRef.current = THREE.MathUtils.lerp(carSpeedRef.current, 0, delta * 5);

      if (orbitRef.current && (driveState === 'configurator' || driveState === 'photo_mode')) {
        orbitRef.current.target.copy(carGroupRef.current.position);
        orbitRef.current.target.y += (car.orbitYOffset !== undefined ? car.orbitYOffset : 0.5);
      }
    }
  });

  return (
    <group ref={carGroupRef}>
      <primitive
        object={scene}
        scale={car.scale}
        position={[0, suspensionHeight + (car.yOffset || 0), 0]}
        rotation={[0, car.rotationY !== undefined ? car.rotationY : Math.PI, 0]}
      />
    </group>
  );
}

export default function SimulatorPage() {
  const [started, setStarted] = useState(false);
  const [driveState, setDriveState] = useState<DriveSequenceState>('configurator');

  const [selectedCarId, setSelectedCarId] = useState('m4');
  const [selectedWheelId, setSelectedWheelId] = useState('silver');
  const [envPreset, setEnvPreset] = useState('Studio');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('Cinematic Orbit');
  const [suspension, setSuspension] = useState(0);

  const speedRef = useRef<HTMLDivElement>(null);
  const mileageRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<any>(null);
  const carGroupRef = useRef<THREE.Group>(null!);
  const carSpeedRef = useRef(0);

  const selectedCar = CAR_MODELS.find(c => c.id === selectedCarId) || CAR_MODELS[0];
  const selectedWheelColor = WHEEL_COLORS.find(w => w.id === selectedWheelId) || WHEEL_COLORS[0];

  return (
    <div className="w-full h-screen bg-black overflow-hidden font-sans">
      {!started && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black text-white">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }}
            className="flex flex-col items-center p-12 rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/10"
          >
            <h1 className="text-4xl md:text-6xl font-light tracking-[0.2em] mb-4 uppercase">M Garage</h1>
            <p className="text-zinc-400 mb-10 text-center max-w-md font-light text-sm tracking-widest">
              Enter the ultra-realistic digital twin.
            </p>
            <button
              onClick={() => setStarted(true)}
              className="px-12 py-4 bg-white/10 border border-white/20 text-white text-sm uppercase tracking-[0.3em] hover:bg-white hover:text-black transition-all duration-500 rounded-full"
            >
              Enter Experience
            </button>
          </motion.div>
        </div>
      )}

      {/* Dim overlay during "entering drive" sequence */}
      <AnimatePresence>
        {driveState === 'entering_drive' && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black pointer-events-none z-10"
          />
        )}
      </AnimatePresence>

      <KeyboardControls
        map={[
          { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
          { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
          { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
          { name: 'right', keys: ['ArrowRight', 'KeyD'] },
        ]}
      >
        <Canvas shadows dpr={[1, 2]}>
          <color attach="background" args={['#000000']} />

          <PerspectiveCamera makeDefault position={[2.5, 1.2, 2.5]} fov={45} />

          <OrbitControls
            ref={orbitRef}
            enabled={cameraPreset === 'Free'}
            enablePan={false}
            autoRotate={cameraPreset === 'Free' && driveState === 'configurator'}
            autoRotateSpeed={0.02 * 50} /* 0.02 speed as requested, assuming scale. Threejs default is 2.0 = 30s per orbit */
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 2 - 0.05}
            minDistance={(selectedCar as any).minZoom || 0.5}
            maxDistance={(selectedCar as any).maxZoom || 20}
          />

          <Suspense fallback={null}>
            {started && (
              <>
                <HybridCar
                  car={selectedCar}
                  wheelColor={selectedWheelColor}
                  suspensionHeight={suspension}
                  driveState={driveState}
                  speedRef={speedRef}
                  carSpeedRef={carSpeedRef}
                  mileageRef={mileageRef}
                  orbitRef={orbitRef}
                  carGroupRef={carGroupRef}
                />
                <HighwayEnvironment preset={envPreset} />
                <AAACameraSystem
                  carGroupRef={carGroupRef}
                  carSpeedRef={carSpeedRef}
                  preset={cameraPreset}
                  driveState={driveState}
                  car={selectedCar}
                  onSequenceComplete={() => {
                    setDriveState('driving');
                    setCameraPreset('Driver');
                  }}
                />
              </>
            )}
          </Suspense>
        </Canvas>
      </KeyboardControls>

      {/* Configurator UI */}
      <AnimatePresence>
        {started && (driveState === 'configurator' || driveState === 'photo_mode') && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: 50 }} transition={{ duration: 0.5 }}
            className="absolute inset-0 pointer-events-none p-8 pt-24 flex flex-col justify-between z-20"
          >
            {/* Top Bar */}
            <div className="flex justify-between items-start pointer-events-auto">
              <div className="text-white flex-1">
                <h2 className="text-3xl font-light tracking-[0.2em] uppercase">{selectedCar.name}</h2>
                <p className="text-xs text-zinc-400 tracking-widest mt-1">Configurator & Garage</p>
                {driveState === 'photo_mode' && (
                  <span className="inline-block mt-2 px-3 py-1 bg-red-500/20 text-red-500 text-[10px] tracking-widest uppercase border border-red-500/30 rounded">
                    Photo Mode Enabled (Physics Paused)
                  </span>
                )}
              </div>

              {/* Environment Controls */}
              <div className="flex gap-2">
                {['Studio', 'Night', 'Golden Hour', 'Motorsport'].map(preset => (
                  <button
                    key={preset}
                    onClick={() => setEnvPreset(preset)}
                    className={`px-4 py-2 text-[10px] uppercase tracking-widest rounded-full transition-all duration-300 backdrop-blur-md border ${envPreset === preset ? 'bg-white/20 border-white/40 text-white' : 'bg-black/40 border-white/10 text-zinc-400 hover:text-white'}`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Bottom Controls Panel */}
            <div className="pointer-events-auto flex flex-col xl:flex-row gap-6 max-w-[90vw] mx-auto w-full bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 overflow-hidden items-center">

              <div className="flex-1 min-w-[150px]">
                <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 mb-3">Model Selection</h3>
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {CAR_MODELS.map(car => (
                    <button
                      key={car.id}
                      onClick={() => setSelectedCarId(car.id)}
                      className={`px-4 py-3 rounded-xl text-left transition-all whitespace-nowrap ${selectedCarId === car.id ? 'bg-white/10 border-white/30' : 'bg-transparent border-transparent hover:bg-white/5'} border`}
                    >
                      <div className="text-xs text-white tracking-wider">{car.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-none">
                <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 mb-3">Wheel</h3>
                <div className="flex gap-3">
                  {WHEEL_COLORS.map(wheel => (
                    <button
                      key={wheel.id}
                      onClick={() => setSelectedWheelId(wheel.id)}
                      className={`w-8 h-8 rounded-full border-2 transition-all shrink-0 ${selectedWheelId === wheel.id ? 'border-white scale-110' : 'border-white/20 hover:border-white/50'}`}
                      style={{ backgroundColor: wheel.color }}
                      title={wheel.name}
                    />
                  ))}
                </div>
              </div>

              <div className="flex-1 min-w-[250px]">
                <h3 className="text-[10px] uppercase tracking-widest text-zinc-500 mb-3">Camera View</h3>
                <div className="grid grid-cols-4 gap-2 h-[80px] overflow-y-auto pr-2 scrollbar-hide">
                  {CAMERA_PRESETS.map(preset => (
                    <button
                      key={preset}
                      onClick={() => {
                        setCameraPreset(preset);
                      }}
                      className={`text-[9px] uppercase tracking-wider py-2 px-2 rounded-lg transition-all whitespace-nowrap text-center ${cameraPreset === preset ? 'bg-white/20 text-white' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pl-4 border-l border-white/10 h-full flex items-center gap-2">
                {driveState === 'photo_mode' && (
                  <button
                    onClick={() => {
                      setDriveState('driving');
                      setCameraPreset('Driver');
                    }}
                    className="px-6 py-4 bg-white/10 text-white text-xs uppercase tracking-widest rounded-xl hover:bg-white hover:text-black transition-all whitespace-nowrap"
                  >
                    Resume
                  </button>
                )}

                {driveState === 'configurator' && (
                  <button
                    onClick={() => {
                      setDriveState('entering_drive');
                      // Reset to a nice side view to watch the entering animation
                      setCameraPreset('Side Profile');
                    }}
                    className="px-6 py-4 bg-bmw-blue text-white font-bold text-xs uppercase tracking-[0.3em] rounded-xl hover:bg-blue-600 transition-all shadow-[0_0_20px_rgba(28,105,212,0.4)] hover:shadow-[0_0_30px_rgba(28,105,212,0.8)] whitespace-nowrap"
                  >
                    Drive
                  </button>
                )}
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Driving HUD */}
      <AnimatePresence>
        {started && driveState === 'driving' && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
            className="absolute inset-0 pointer-events-none z-20"
          >
            <div className="absolute top-28 right-10 flex gap-4 pointer-events-auto">
              <button
                onClick={() => {
                  setDriveState('photo_mode');
                  setCameraPreset('Free');
                }}
                className="px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs uppercase tracking-widest rounded-xl hover:bg-white hover:text-black transition-all"
              >
                Photo Mode
              </button>
              <button
                onClick={() => {
                  setDriveState('configurator');
                  setCameraPreset('Rear Hero');
                }}
                className="px-6 py-3 bg-red-500/20 backdrop-blur-md border border-red-500/40 text-red-500 font-bold text-xs uppercase tracking-widest rounded-xl hover:bg-red-500 hover:text-white transition-all"
              >
                Exit Drive
              </button>
            </div>

            {/* Quick Camera Switcher while driving */}
            <div className="absolute top-28 left-10 flex flex-wrap max-w-md gap-2 pointer-events-auto">
              {['Driver', 'Passenger', 'Chase', 'Drone', 'Bumper', 'Hood', 'Roof', 'Exhaust', 'Wheel'].map(preset => (
                <button
                  key={preset}
                  onClick={() => setCameraPreset(preset as CameraPreset)}
                  className={`px-4 py-2 text-[10px] uppercase tracking-widest rounded-full transition-all duration-300 backdrop-blur-md border ${cameraPreset === preset ? 'bg-white/20 border-white/40 text-white' : 'bg-black/40 border-white/10 text-zinc-400 hover:text-white'}`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="absolute bottom-10 left-10 right-10 flex justify-between items-end text-white font-mono pointer-events-none drop-shadow-lg">
              <div className="bg-black/60 backdrop-blur-md p-4 rounded-xl border border-white/10 w-48">
                <div className="text-zinc-400 uppercase text-xs tracking-widest mb-1">Odometer</div>
                <div className="text-2xl font-bold flex items-end gap-1">
                  <span ref={mileageRef}>15420.0</span> <span className="text-sm text-zinc-400 mb-1">km</span>
                </div>
              </div>

              <div className="bg-black/60 backdrop-blur-md p-6 rounded-full border-4 border-bmw-blue w-40 h-40 flex flex-col items-center justify-center shadow-[0_0_30px_rgba(28,105,212,0.3)]">
                <div ref={speedRef} className="text-6xl font-bold italic">0</div>
                <div className="text-xs uppercase tracking-widest text-zinc-400 mt-2 font-sans">KM/H</div>
              </div>

              <div className="bg-black/60 backdrop-blur-md p-4 rounded-xl border border-white/10 text-right w-48">
                <div className="text-bmw-blue uppercase text-xs tracking-widest mb-1">Drive Mode</div>
                <div className="text-xl font-bold text-red-500">
                  {selectedCar.mode}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

CAR_MODELS.forEach((car) => {
  useGLTF.preload(car.modelPath);
});
