import React from 'react';
import { Canvas } from '@react-three/fiber';
import { ScrollControls, Scroll, Stars } from '@react-three/drei';
import { CameraRig } from './components/CameraRig';
import { PathHelper } from './components/PathHelper';
import { HUD } from './components/HUD';
import { AmbientAudio } from './components/AmbientAudio';

// Import our 5 placeholder scene components
import { StationExterior } from './scenes/StationExterior';
import { DockingBay } from './scenes/DockingBay';
import { Corridor } from './scenes/Corridor';
import { SystemsBay } from './scenes/SystemsBay';
import { ObservationDeck } from './scenes/ObservationDeck';

// Global debug toggle for spline visualization and helper lines
const DEBUG = false;

function App() {
  return (
    <div className="relative w-full h-full bg-space-black">
      {/* Reusable Audio Synthesizer */}
      <AmbientAudio />
      
      {/* 2D CRT HUD Overlay */}
      <HUD />

      {/* WebGL Canvas */}
      <Canvas
        camera={{
          position: [0, 15, 60],
          fov: 60,
          near: 0.1,
          far: 1000
        }}
        gl={{ antialias: true }}
      >
        {/* Deep dark background color for space */}
        <color attach="background" args={['#08080c']} />

        {/* Ambient light for basic fallback visibility */}
        <ambientLight intensity={0.15} />

        {/* Vast, clean, spaced-out starfield point cloud */}
        <Stars radius={250} depth={80} count={1800} factor={3.5} saturation={0} fade speed={0.5} />

        {/* Scroll controls: 8 pages long with damping of 0.3 */}
        <ScrollControls pages={8} damping={0.3} infinite={false}>
          {/* The active camera rig control script */}
          <CameraRig />
          
          {/* Camera path line helper for visual feedback (gated behind debug flag) */}
          {DEBUG && <PathHelper />}

          {/* Scenes placed at their respective world coordinates */}
          <StationExterior />
          <DockingBay />
          <Corridor />
          <SystemsBay />
          <ObservationDeck />
        </ScrollControls>
      </Canvas>
    </div>
  );
}

export default App;
