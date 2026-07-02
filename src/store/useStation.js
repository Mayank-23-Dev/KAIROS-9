import { create } from 'zustand';

export const useStation = create((set) => ({
  scrollProgress: 0,
  activatedTerminals: [],
  currentSceneLabel: 'Station Exterior',
  cameraPosition: [0, 0, 0],
  lookAtPoint: [0, 0, 0],
  
  setScrollProgress: (progress) => set({ scrollProgress: progress }),
  
  setCameraTelemetry: (pos, target) => set({
    cameraPosition: [pos.x, pos.y, pos.z],
    lookAtPoint: [target.x, target.y, target.z]
  }),
  
  activateTerminal: (id) => 
    set((state) => {
      if (state.activatedTerminals.includes(id)) return {};
      return { activatedTerminals: [...state.activatedTerminals, id] };
    }),
    
  setCurrentSceneLabel: (label) => set({ currentSceneLabel: label }),
  
  resetStore: () => set({
    scrollProgress: 0,
    activatedTerminals: [],
    currentSceneLabel: 'Station Exterior',
    cameraPosition: [0, 0, 0],
    lookAtPoint: [0, 0, 0]
  })
}));
