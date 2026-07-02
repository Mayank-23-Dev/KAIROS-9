import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStation } from '../store/useStation';

export function Flicker({
  position = [0, 0, 0],
  type = 'point', // 'point' or 'spot'
  color = '#ffffff',
  minIntensity = 0.2,
  maxIntensity = 5.0,
  distance = 15,
  decay = 2,
  steady = false,
  ...props
}) {
  const lightRef = useRef();
  const setFlickerIntensity = useStation((state) => state.setFlickerIntensity);

  // Mount/unmount console logger
  useEffect(() => {
    console.warn(`[FLICKER_DEBUG] Component mounted. Pos: [${position.join(', ')}] | Steady: ${steady}`);
    return () => console.warn("[FLICKER_DEBUG] Component unmounted.");
  }, [JSON.stringify(position)]);

  useFrame((state) => {
    if (!lightRef.current) return;

    let targetIntensity = 0;

    if (steady) {
      // Smoothly interpolate to max intensity when in steady state
      targetIntensity = THREE.MathUtils.lerp(
        lightRef.current.intensity,
        maxIntensity,
        0.15
      );
    } else {
      // Dynamic, unpredictable flickering algorithm using multiple coprime frequencies and sudden dropouts
      const time = state.clock.getElapsedTime();
      
      // Overlapping coprime-like frequencies to avoid clean repeating cycles
      const base1 = Math.sin(time * 17.3) * 0.4;
      const base2 = Math.cos(time * 31.7) * 0.35;
      const base3 = Math.sin(time * 5.9) * 0.15;
      
      // Add sudden brownouts/blackouts using pseudo-random probability
      const noiseVal = Math.random();
      let dropoutFactor = 1.0;
      if (noiseVal > 0.97) {
        dropoutFactor = 0.02; // Near-blackout
      } else if (noiseVal > 0.94) {
        dropoutFactor = 0.25; // Brownout
      }

      targetIntensity = minIntensity + (base1 + base2 + base3 + 0.9) * (maxIntensity - minIntensity) * dropoutFactor;
      targetIntensity = Math.max(minIntensity, Math.min(maxIntensity, targetIntensity));
    }

    // Apply intensity
    lightRef.current.intensity = targetIntensity;
    
    // Log intensity updates to console on every frame
    console.log(`[FLICKER_DEBUG] Intensity: ${targetIntensity.toFixed(4)} | Steady: ${steady}`);

    // Update global store state for on-screen debug display
    setFlickerIntensity(targetIntensity);
  });

  if (type === 'spot') {
    return (
      <spotLight
        ref={lightRef}
        position={position}
        color={color}
        distance={distance}
        decay={decay}
        intensity={minIntensity}
        angle={Math.PI / 4}
        penumbra={0.5}
        castShadow
        {...props}
      />
    );
  }

  return (
    <pointLight
      ref={lightRef}
      position={position}
      color={color}
      distance={distance}
      decay={decay}
      intensity={minIntensity}
      castShadow
      {...props}
    />
  );
}
