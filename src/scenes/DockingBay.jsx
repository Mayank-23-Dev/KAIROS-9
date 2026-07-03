import React from 'react';
import { Text } from '@react-three/drei';
import { useStation } from '../store/useStation';
import { Flicker } from '../components/Flicker';

export function DockingBay() {
  const scrollProgress = useStation((state) => state.scrollProgress);
  
  // Overhead light snaps to steady at t >= 0.18
  const isSteady = scrollProgress >= 0.18;

  if (scrollProgress < 0.05) return null;

  return (
    <group position={[0, 2, 35]}>
      {/* Docking Bay Chamber - reacts to lighting now */}
      <mesh>
        <boxGeometry args={[12, 6, 12]} />
        <meshStandardMaterial color="#3b82f6" wireframe roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Docking Bay Solid Floor (receives flickering point light) */}
      <mesh position={[0, -2.99, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#0b1329" roughness={0.5} metalness={0.6} />
      </mesh>

      {/* Docking Bay Solid Ceiling (receives flickering point light) */}
      <mesh position={[0, 2.99, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#0b1329" roughness={0.5} metalness={0.6} />
      </mesh>
      
      {/* The emergency flickering overhead light */}
      <Flicker
        position={[0, 2.8, 0]}
        type="point"
        color="#60a5fa"
        minIntensity={0.15}
        maxIntensity={5.0}
        distance={20}
        decay={1.5}
        steady={isSteady}
      />

      {/* Small physical light bulb fixture mesh */}
      <mesh position={[0, 2.9, 0]}>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshBasicMaterial color={isSteady ? "#60a5fa" : "#3b82f6"} />
      </mesh>
      
      {/* 3D Label */}
      <Text
        position={[0, 4, 0]}
        fontSize={1.2}
        color="#60a5fa"
        anchorX="center"
        anchorY="middle"
      >
        [ SCENE 1: DOCKING BAY ]
      </Text>
    </group>
  );
}
export default DockingBay;
