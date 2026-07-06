import { create } from 'zustand';

interface AppState {
  isMenuOpen: boolean;
  toggleMenu: () => void;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
}

export const useStore = create<AppState>((set) => ({
  isMenuOpen: false,
  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
  selectedModel: 'M4 Competition',
  setSelectedModel: (model) => set({ selectedModel: model }),
}));
