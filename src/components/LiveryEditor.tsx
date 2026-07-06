'use client';

import { useLiveryStore, DecalLayer, DecalMaterialType } from '@/store/useLiveryStore';
import { motion, AnimatePresence } from 'framer-motion';

const PRESETS = [
  {
    name: 'Single Stripe',
    url: 'data:image/svg+xml;base64,' + (typeof window !== 'undefined' ? btoa('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="1000" viewBox="0 0 100 1000"><rect width="100" height="1000" fill="white" /></svg>') : ''),
    scale: [1, 5, 1] as [number, number, number],
  },
  {
    name: 'Double Stripe',
    url: 'data:image/svg+xml;base64,' + (typeof window !== 'undefined' ? btoa('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="1000" viewBox="0 0 200 1000"><rect width="80" height="1000" fill="white" /><rect x="120" width="80" height="1000" fill="white" /></svg>') : ''),
    scale: [1.5, 5, 1] as [number, number, number],
  },
  {
    name: 'Solid Block (No Texture)',
    url: null,
    scale: [2, 2, 2] as [number, number, number],
  }
];

export default function LiveryEditor() {
  const { layers, selectedLayerId, addLayer, updateLayer, removeLayer, selectLayer, reorderLayer } = useLiveryStore();
  const activeLayer = layers.find(l => l.id === selectedLayerId);

  const handleAddPreset = (preset: typeof PRESETS[0]) => {
    addLayer({
      name: preset.name,
      textureUrl: preset.url,
      color: '#ffffff',
      opacity: 1,
      position: [0, 1.5, 1], // default top-ish
      rotation: [Math.PI / 2, 0, 0], // flat on hood
      scale: preset.scale,
      materialType: 'Gloss',
      visible: true
    });
  };

  return (
    <div className="flex flex-col h-full bg-black/40 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
      
      {/* Top Header */}
      <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center bg-black/20">
        <h3 className="text-white font-bold uppercase tracking-widest text-sm">Livery Studio</h3>
        <span className="text-xs text-zinc-500 font-mono">{layers.length} Layers</span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Layer List (Left) */}
        <div className="w-1/3 border-r border-white/10 flex flex-col">
          <div className="p-4 border-b border-white/10">
            <p className="text-xs text-zinc-500 uppercase tracking-widest mb-3">Add Graphic</p>
            <div className="grid grid-cols-1 gap-2">
              {PRESETS.map((p, i) => (
                <button 
                  key={i} 
                  onClick={() => handleAddPreset(p)}
                  className="bg-zinc-900/50 hover:bg-zinc-800 text-xs text-white p-2 rounded border border-white/5 transition-colors text-left"
                >
                  + {p.name}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {layers.map(layer => (
              <div 
                key={layer.id} 
                className={`flex items-center justify-between p-3 rounded cursor-pointer transition-colors ${selectedLayerId === layer.id ? 'bg-bmw-blue/20 border border-bmw-blue/50' : 'hover:bg-white/5 border border-transparent'}`}
                onClick={() => selectLayer(layer.id)}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-4 h-4 rounded-full border border-white/20 shrink-0" style={{ backgroundColor: layer.color }} />
                  <span className="text-xs text-white truncate">{layer.name}</span>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); removeLayer(layer.id); }} className="text-zinc-600 hover:text-red-500 px-1">&times;</button>
                </div>
              </div>
            ))}
            {layers.length === 0 && (
              <div className="p-6 text-center text-zinc-600 text-xs uppercase tracking-widest">
                No Layers
              </div>
            )}
          </div>
        </div>

        {/* Editor (Right) */}
        <div className="w-2/3 p-6 overflow-y-auto bg-gradient-to-br from-transparent to-black/30">
          {activeLayer ? (
            <div className="space-y-6">
              <div>
                <h4 className="text-white text-sm font-bold uppercase tracking-widest mb-4">Edit: {activeLayer.name}</h4>
                
                {/* Color */}
                <div className="mb-6">
                  <label className="text-xs text-zinc-500 uppercase tracking-widest block mb-2">Color</label>
                  <div className="flex gap-2">
                    {['#ffffff', '#000000', '#c21807', '#1c69d4', '#d4af37', '#888888'].map(c => (
                      <button 
                        key={c}
                        onClick={() => updateLayer(activeLayer.id, { color: c })}
                        className={`w-8 h-8 rounded-full border-2 ${activeLayer.color === c ? 'border-white' : 'border-transparent'}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    <input 
                      type="color" 
                      value={activeLayer.color} 
                      onChange={e => updateLayer(activeLayer.id, { color: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border-0 p-0 bg-transparent"
                    />
                  </div>
                </div>

                {/* Material */}
                <div className="mb-6">
                  <label className="text-xs text-zinc-500 uppercase tracking-widest block mb-2">Material Finish</label>
                  <div className="flex flex-wrap gap-2">
                    {(['Gloss', 'Matte', 'Metallic', 'Carbon', 'Chrome'] as DecalMaterialType[]).map(m => (
                      <button 
                        key={m}
                        onClick={() => updateLayer(activeLayer.id, { materialType: m })}
                        className={`px-3 py-1.5 text-xs rounded border transition-colors ${activeLayer.materialType === m ? 'bg-white text-black border-white font-bold' : 'bg-transparent text-zinc-400 border-zinc-700 hover:border-zinc-500'}`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sliders */}
                <div className="space-y-4">
                  {/* Position */}
                  <div>
                    <label className="flex justify-between text-xs text-zinc-500 uppercase tracking-widest mb-1">
                      <span>Position Z (Front/Back)</span>
                      <span>{activeLayer.position[2].toFixed(2)}</span>
                    </label>
                    <input type="range" min="-3" max="3" step="0.01" value={activeLayer.position[2]} onChange={e => updateLayer(activeLayer.id, { position: [activeLayer.position[0], activeLayer.position[1], parseFloat(e.target.value)] })} className="w-full accent-white" />
                  </div>
                  <div>
                    <label className="flex justify-between text-xs text-zinc-500 uppercase tracking-widest mb-1">
                      <span>Position X (Left/Right)</span>
                      <span>{activeLayer.position[0].toFixed(2)}</span>
                    </label>
                    <input type="range" min="-2" max="2" step="0.01" value={activeLayer.position[0]} onChange={e => updateLayer(activeLayer.id, { position: [parseFloat(e.target.value), activeLayer.position[1], activeLayer.position[2]] })} className="w-full accent-white" />
                  </div>
                  <div>
                    <label className="flex justify-between text-xs text-zinc-500 uppercase tracking-widest mb-1">
                      <span>Position Y (Up/Down)</span>
                      <span>{activeLayer.position[1].toFixed(2)}</span>
                    </label>
                    <input type="range" min="-1" max="3" step="0.01" value={activeLayer.position[1]} onChange={e => updateLayer(activeLayer.id, { position: [activeLayer.position[0], parseFloat(e.target.value), activeLayer.position[2]] })} className="w-full accent-white" />
                  </div>

                  {/* Scale */}
                  <div className="pt-4 border-t border-white/10">
                    <label className="flex justify-between text-xs text-zinc-500 uppercase tracking-widest mb-1">
                      <span>Scale Uniform</span>
                      <span>{activeLayer.scale[0].toFixed(2)}</span>
                    </label>
                    <input type="range" min="0.1" max="10" step="0.1" value={activeLayer.scale[0]} onChange={e => updateLayer(activeLayer.id, { scale: [parseFloat(e.target.value), parseFloat(e.target.value) * (activeLayer.scale[1]/activeLayer.scale[0]), activeLayer.scale[2]] })} className="w-full accent-white" />
                  </div>

                  {/* Rotation */}
                  <div className="pt-4 border-t border-white/10">
                    <label className="flex justify-between text-xs text-zinc-500 uppercase tracking-widest mb-1">
                      <span>Rotation (Y-Axis)</span>
                      <span>{(activeLayer.rotation[1] * (180/Math.PI)).toFixed(0)}&deg;</span>
                    </label>
                    <input type="range" min="-3.14" max="3.14" step="0.01" value={activeLayer.rotation[1]} onChange={e => updateLayer(activeLayer.id, { rotation: [activeLayer.rotation[0], parseFloat(e.target.value), activeLayer.rotation[2]] })} className="w-full accent-white" />
                  </div>
                  
                  {/* Opacity */}
                  <div className="pt-4 border-t border-white/10">
                    <label className="flex justify-between text-xs text-zinc-500 uppercase tracking-widest mb-1">
                      <span>Opacity</span>
                      <span>{(activeLayer.opacity * 100).toFixed(0)}%</span>
                    </label>
                    <input type="range" min="0" max="1" step="0.05" value={activeLayer.opacity} onChange={e => updateLayer(activeLayer.id, { opacity: parseFloat(e.target.value) })} className="w-full accent-white" />
                  </div>
                </div>

              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-center px-4">
              <p className="text-zinc-600 text-sm">Select a layer on the left to edit its properties or add a new graphic.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
