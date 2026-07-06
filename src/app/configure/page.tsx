'use client';

import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera, PresentationControls, Stage } from '@react-three/drei';
import { Suspense, useState, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';

import { useGLTF, Center, Decal } from '@react-three/drei';
import { CAR_MODELS, WHEEL_COLORS } from '../simulator/page';
import { useLiveryStore } from '@/store/useLiveryStore';
import LiveryEditor from '@/components/LiveryEditor';

import { LiveryDecal } from '@/components/LiveryDecal';

// Basic customizable car
function CustomizableCar({ color, wheelColor, modelPath, scale, paintMaterial }: { color: string, wheelColor: typeof WHEEL_COLORS[0], modelPath: string, scale: number, paintMaterial?: string }) {
  const group = useRef<THREE.Group>(null);
  const paintMeshRef = useRef<THREE.Mesh | null>(null);
  const { layers } = useLiveryStore();
  const { scene } = useGLTF(modelPath);

  const clonedScene = useMemo(() => {
    const s = scene.clone();
    
    s.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const meshName = mesh.name.toLowerCase();
          const matName = (mesh.material as THREE.Material).name ? (mesh.material as THREE.Material).name.toLowerCase() : '';
          
          let isPaint = false;
          if (paintMaterial && matName === paintMaterial.toLowerCase()) {
            isPaint = true;
          } else if (!paintMaterial) {
            isPaint = matName === 'material_692' || matName.includes('paint') || matName.includes('body') || matName.includes('exterior') || matName.includes('color');
          }
          
          if (isPaint) {
            if (!paintMeshRef.current) paintMeshRef.current = mesh;
            if (color !== 'original') {
              mesh.material = new THREE.MeshStandardMaterial({
                name: matName,
                color: color,
                roughness: 0.1,
                metalness: 0.9,
                envMapIntensity: 2
              });
            }
          }
          
          // Change wheel rims based on wheel color
          if (
            (meshName.includes('rim') || matName.includes('rim') || meshName.includes('alloy') || matName.includes('alloy') || matName === 'material_753') 
            && !meshName.includes('tire') && !matName.includes('tire')
            && !meshName.includes('rubber') && !matName.includes('rubber')
          ) {
            mesh.material = new THREE.MeshStandardMaterial({
              name: 'CustomWheelMat',
              color: wheelColor.color,
              metalness: wheelColor.metalness,
              roughness: wheelColor.roughness,
              envMapIntensity: 1.5
            });
          }
        }
      }
    });
    
    return s;
  }, [scene, color, wheelColor, paintMaterial]);

  return (
    <group ref={group}>
      <Center>
        <primitive object={clonedScene} scale={scale} rotation={[0, Math.PI, 0]} />
        {paintMeshRef.current && layers.filter(l => l.visible).map(layer => (
          <LiveryDecal key={layer.id} layer={layer} meshRef={paintMeshRef as React.MutableRefObject<THREE.Mesh>} />
        ))}
      </Center>
    </group>
  );
}

export default function ConfiguratorPage() {
  const [paintColor, setPaintColor] = useState('original');
  const [selectedWheelId, setSelectedWheelId] = useState(WHEEL_COLORS[0].id);
  const [selectedCarId, setSelectedCarId] = useState(CAR_MODELS[0].id);
  const [activeTab, setActiveTab] = useState<'paint' | 'wheels' | 'patterns' | 'photo'>('paint');
  const [envPreset, setEnvPreset] = useState('studio');

  const selectedCar = CAR_MODELS.find(c => c.id === selectedCarId) || CAR_MODELS[0];
  const selectedWheelColor = WHEEL_COLORS.find(w => w.id === selectedWheelId) || WHEEL_COLORS[0];

  const colors = [
    { name: 'Original Factory / Livery', hex: 'original', css: 'linear-gradient(135deg, #0082d5 33%, #00205b 33% 66%, #e60026 66%)' },
    { name: 'Alpine White', hex: '#FFFFFF' },
    { name: 'M Sao Paulo Yellow', hex: '#E6D55E' },
    { name: 'Isle of Man Green', hex: '#114a2a' },
    { name: 'Black Sapphire', hex: '#111111' },
    { name: 'Tanzanite Blue', hex: '#000080' },
    { name: 'Toronto Red', hex: '#C21807' },
  ];

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-white overflow-hidden pt-20">
      
      <div className="flex-1 relative flex flex-col md:flex-row overflow-hidden">
        
        {/* 3D Viewer Area */}
        <div className="w-full md:w-2/3 h-[50vh] md:h-full relative cursor-grab active:cursor-grabbing">
          <Canvas shadows dpr={[1, 2]}>
            <PerspectiveCamera makeDefault position={[-5, 2, 5]} fov={45} />
            <color attach="background" args={['#09090b']} />
            
            <Suspense fallback={null}>
              <PresentationControls 
                speed={1.5} 
                global 
                zoom={0.8} 
                polar={[-0.1, Math.PI / 4]}
                azimuth={[-Math.PI, Math.PI]}
              >
                <Stage environment={envPreset as any} intensity={0.5} adjustCamera={1.5} contactShadow={{ opacity: 0.8, blur: 2 }}>
                  <CustomizableCar color={paintColor} wheelColor={selectedWheelColor} modelPath={selectedCar.modelPath} scale={selectedCar.scale} paintMaterial={selectedCar.paintMaterial} />
                </Stage>
              </PresentationControls>
            </Suspense>
          </Canvas>
          <div className="absolute bottom-4 left-4 text-xs text-zinc-500 uppercase tracking-widest pointer-events-none">
            Drag to Rotate &bull; Scroll to Zoom
          </div>
        </div>

        {/* Control Panel */}
        <div className="w-full md:w-1/3 h-[50vh] md:h-full bg-black border-l border-zinc-900 p-8 overflow-y-auto flex flex-col relative">
          
          {activeTab === 'patterns' ? (
            <div className="absolute inset-0 z-10 flex flex-col bg-black">
              <div className="p-4 border-b border-zinc-900 flex justify-between items-center bg-zinc-950">
                <h2 className="text-xl font-bold uppercase tracking-widest text-white">Pattern & Livery Studio</h2>
                <button 
                  onClick={() => setActiveTab('paint')}
                  className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white transition-colors border border-zinc-700 px-3 py-1 rounded"
                >
                  Close Studio
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <LiveryEditor />
              </div>
            </div>
          ) : null}

          {activeTab === 'photo' ? (
            <div className="absolute inset-0 z-10 flex flex-col bg-black p-8">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold uppercase tracking-widest text-white">Photo Mode</h2>
                <button onClick={() => setActiveTab('paint')} className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white transition-colors border border-zinc-700 px-3 py-1 rounded">Close</button>
              </div>
              
              <h3 className="text-sm font-semibold uppercase tracking-widest mb-4 border-b border-zinc-900 pb-2">Environment</h3>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {['studio', 'city', 'sunset', 'dawn', 'night', 'warehouse'].map((env) => (
                  <button
                    key={env}
                    onClick={() => setEnvPreset(env)}
                    className={`py-4 text-xs font-bold uppercase tracking-widest border transition-all ${envPreset === env ? 'border-bmw-blue bg-bmw-blue/10 text-white' : 'border-zinc-800 text-zinc-400 hover:border-zinc-500 hover:bg-white/5'}`}
                  >
                    {env}
                  </button>
                ))}
              </div>
              <button 
                onClick={() => alert("Screenshot captured (placeholder for functionality)")} 
                className="mt-auto w-full py-4 bg-white text-black font-bold uppercase tracking-widest hover:bg-zinc-200 transition-colors"
              >
                Take Snapshot
              </button>
            </div>
          ) : null}

          <h1 className="text-3xl font-bold tracking-tighter uppercase mb-2">Build Your Own</h1>
          <p className="text-zinc-400 text-sm mb-6">{selectedCar.name} M xDrive</p>

          <div className="flex gap-4 mb-8 border-b border-zinc-900 pb-4">
            {['paint', 'wheels', 'patterns', 'photo'].map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`text-xs uppercase tracking-widest font-bold transition-colors ${activeTab === tab ? 'text-white border-b-2 border-bmw-blue pb-1' : 'text-zinc-600 hover:text-zinc-400'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className={`mb-10 ${activeTab !== 'paint' ? 'hidden' : ''}`}>
            <h3 className="text-sm font-semibold uppercase tracking-widest mb-4 border-b border-zinc-900 pb-2">Select Model</h3>
            <div className="flex flex-col gap-2 mb-10">
              {CAR_MODELS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCarId(c.id)}
                  className={`text-left px-4 py-3 border transition-all ${selectedCarId === c.id ? 'border-bmw-blue bg-white/5 text-white' : 'border-zinc-800 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'}`}
                >
                  <span className="font-bold">{c.name}</span>
                </button>
              ))}
            </div>

            <h3 className="text-sm font-semibold uppercase tracking-widest mb-4 border-b border-zinc-900 pb-2">Exterior Paint</h3>
            <div className="flex flex-wrap gap-4">
              {colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setPaintColor(c.hex)}
                  className={`w-12 h-12 rounded-full border-4 transition-all ${paintColor === c.hex ? 'border-white scale-110 shadow-lg' : 'border-zinc-800 hover:border-zinc-600'}`}
                  style={c.css ? { background: c.css } : { backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>
            <p className="mt-4 text-sm text-zinc-400">{colors.find(c => c.hex === paintColor)?.name}</p>
          </div>

          <div className={`mb-10 ${activeTab !== 'wheels' ? 'hidden' : ''}`}>
            <h3 className="text-sm font-semibold uppercase tracking-widest mb-4 border-b border-zinc-900 pb-2">Wheels</h3>
            <div className="flex flex-wrap gap-4">
              {WHEEL_COLORS.map((wheel) => (
                <button
                  key={wheel.id}
                  onClick={() => setSelectedWheelId(wheel.id)}
                  className={`flex flex-col items-center p-3 border rounded-xl transition-all ${selectedWheelId === wheel.id ? 'border-bmw-blue bg-white/10 scale-105' : 'border-zinc-800 bg-transparent hover:border-zinc-600'}`}
                >
                  <div className="w-8 h-8 rounded-full mb-2 shadow-md border border-white/20" style={{ backgroundColor: wheel.color }} />
                  <h3 className="font-bold text-xs">{wheel.name}</h3>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-auto pt-10">
            <div className="flex justify-between items-center mb-6">
              <span className="text-zinc-400 uppercase tracking-widest text-xs">Total Price</span>
              <span className="text-2xl font-bold">₹ 1,53,00,000</span>
            </div>
            <button className="w-full py-4 bg-white text-black font-bold uppercase tracking-widest hover:bg-zinc-200 transition-colors">
              Summary & Order
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

// Preload models for the configurator
CAR_MODELS.forEach((car) => {
  useGLTF.preload(car.modelPath);
});
