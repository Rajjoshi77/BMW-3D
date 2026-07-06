import { create } from 'zustand';

export type DecalMaterialType = 'Gloss' | 'Matte' | 'Metallic' | 'Carbon' | 'Chrome';

export interface DecalLayer {
  id: string;
  name: string;
  textureUrl: string | null; // null means it's a solid color block or we can use a white square texture
  color: string;
  opacity: number;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  materialType: DecalMaterialType;
  visible: boolean;
}

interface LiveryState {
  layers: DecalLayer[];
  selectedLayerId: string | null;
  addLayer: (layer: Omit<DecalLayer, 'id'>) => void;
  updateLayer: (id: string, updates: Partial<DecalLayer>) => void;
  removeLayer: (id: string) => void;
  selectLayer: (id: string | null) => void;
  reorderLayer: (id: string, direction: 'up' | 'down') => void;
  clearAll: () => void;
}

export const useLiveryStore = create<LiveryState>((set) => ({
  layers: [],
  selectedLayerId: null,
  
  addLayer: (layer) => set((state) => {
    const newLayer = { ...layer, id: Math.random().toString(36).substring(7) };
    return { 
      layers: [...state.layers, newLayer],
      selectedLayerId: newLayer.id 
    };
  }),
  
  updateLayer: (id, updates) => set((state) => ({
    layers: state.layers.map(layer => layer.id === id ? { ...layer, ...updates } : layer)
  })),
  
  removeLayer: (id) => set((state) => ({
    layers: state.layers.filter(layer => layer.id !== id),
    selectedLayerId: state.selectedLayerId === id ? null : state.selectedLayerId
  })),
  
  selectLayer: (id) => set({ selectedLayerId: id }),
  
  reorderLayer: (id, direction) => set((state) => {
    const index = state.layers.findIndex(l => l.id === id);
    if (index < 0) return state;
    
    const newLayers = [...state.layers];
    if (direction === 'up' && index < newLayers.length - 1) {
      [newLayers[index], newLayers[index + 1]] = [newLayers[index + 1], newLayers[index]];
    } else if (direction === 'down' && index > 0) {
      [newLayers[index], newLayers[index - 1]] = [newLayers[index - 1], newLayers[index]];
    }
    
    return { layers: newLayers };
  }),
  
  clearAll: () => set({ layers: [], selectedLayerId: null })
}));
