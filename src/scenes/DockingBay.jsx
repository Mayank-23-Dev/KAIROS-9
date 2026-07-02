import React from 'react';
import { Text } from '@react-three/drei';

export function DockingBay() {
  return (
    <group position={[0, 2, 35]}>
      {/* Docking Bay Chamber Placeholder */}
      <mesh>
        <boxGeometry args={[12, 6, 12]} />
        <meshBasicMaterial color="#3b82f6" wireframe />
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
