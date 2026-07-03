import { create } from 'zustand';

export const useStation = create((set) => ({
  scrollProgress: 0,
  activatedTerminals: [],
  currentSceneLabel: 'Station Exterior',
  cameraPosition: [0, 0, 0],
  lookAtPoint: [0, 0, 0],
  
  // Debug Telemetry
  audioState: 'suspended',
  audioGains: { hum: 0, groan: 0, pad: 0 },
  flickerIntensity: 0,
  interactionFired: false,
  introCompleted: false,
  
  setScrollProgress: (progress) => set({ scrollProgress: progress }),
  setIntroCompleted: (completed) => set({ introCompleted: completed }),
  
  setCameraTelemetry: (pos, target) => set({
    cameraPosition: [pos.x, pos.y, pos.z],
    lookAtPoint: [target.x, target.y, target.z]
  }),
  
  setAudioState: (state) => set({ audioState: state }),
  setAudioGains: (gains) => set((state) => ({ audioGains: { ...state.audioGains, ...gains } })),
  setFlickerIntensity: (intensity) => set({ flickerIntensity: intensity }),
  setInteractionFired: (fired) => set({ interactionFired: fired }),
  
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
    lookAtPoint: [0, 0, 0],
    audioState: 'suspended',
    audioGains: { hum: 0, groan: 0, pad: 0 },
    flickerIntensity: 0,
    interactionFired: false,
    introCompleted: false
  })
}));
