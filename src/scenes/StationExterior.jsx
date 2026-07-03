import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { useStation } from '../store/useStation';

export function StationExterior() {
  const scrollProgress = useStation((state) => state.scrollProgress);
  const stationRef = useRef();
  const beaconRef = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    // 1. Slow independent rotation that stops as you scroll into the station (starts at ~0.08 rad/s)
    if (stationRef.current) {
      const activeFactor = Math.max(0, 1 - scrollProgress * 7); // Stop rotating past t = 0.14
      stationRef.current.rotation.y += 0.07 * activeFactor * state.clock.getDelta();
    }

    // 2. Slow-pulsing red beacon light on the communication spine
    if (beaconRef.current) {
      // Sinusoidal pulsing between 0.2 and 4.0 intensity
      beaconRef.current.intensity = 2.1 + Math.sin(time * 3.0) * 1.9;
    }
  });

  return (
    <group position={[0, 13, 55]}>
      {/* 3D Label above the station */}
      <Text
        position={[0, 8, 0]}
        fontSize={1.2}
        color="#9ca3af"
        anchorX="center"
        anchorY="middle"
      >
        [ SCENE 0: STATION EXTERIOR ]
      </Text>

      {/* Main rotating station group */}
      <group ref={stationRef}>
        {/* Central Hub Module (Hexagonal cylinder) */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[2.5, 2.5, 8, 6]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.9} />
        </mesh>

        {/* Portside Connecting Corridor Corridor */}
        <mesh position={[-5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.6, 0.6, 2.5, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.7} metalness={0.8} />
        </mesh>

        {/* Portside Spherical Module */}
        <mesh position={[-6.8, 0, 0]}>
          <sphereGeometry args={[1.6, 12, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.85} />
        </mesh>

        {/* Starboard Connecting Corridor */}
        <mesh position={[5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.6, 0.6, 2.5, 8]} />
          <meshStandardMaterial color="#334155" roughness={0.7} metalness={0.8} />
        </mesh>

        {/* Starboard Cylindrical Fuel Module */}
        <mesh position={[6.8, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.8, 1.8, 3.8, 8]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.9} />
        </mesh>

        {/* Vertical Communications Spine */}
        <mesh position={[0, 4.2, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 3.8, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.9} />
        </mesh>

        {/* Spine Crossbars (Sensors) */}
        <mesh position={[0, 4.8, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.08, 2.2, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.9} />
        </mesh>

        {/* Beacon Light Bulb fixture */}
        <mesh position={[0, 6.1, 0]}>
          <sphereGeometry args={[0.18, 8, 8]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>

        {/* Pulsing Beacon Light */}
        <pointLight
          ref={beaconRef}
          position={[0, 6.1, 0]}
          color="#ef4444"
          distance={15}
          decay={2.0}
          intensity={2.0}
        />

        {/* Emissive Glowing Windows (cutouts representing active interior sections) */}
        {/* Front-Facing Windows */}
        <mesh position={[-1.8, 1.2, 2.2]}>
          <boxGeometry args={[0.6, 0.3, 0.1]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[1.8, 1.2, 2.2]}>
          <boxGeometry args={[0.6, 0.3, 0.1]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[0, -1.2, 2.2]}>
          <boxGeometry args={[0.8, 0.25, 0.1]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>

        {/* Side Windows */}
        <mesh position={[-6.8, 0.8, 1.3]}>
          <boxGeometry args={[0.4, 0.2, 0.1]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[6.8, 0.8, 1.5]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[0.4, 0.2, 0.1]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>
    </group>
  );
}

export default StationExterior;
