import React from 'react';
import { Text } from '@react-three/drei';

export function SystemsBay() {
  return (
    <group position={[2.5, -0.5, -22]}>
      {/* Systems Bay Chamber Placeholder */}
      <mesh>
        <boxGeometry args={[16, 8, 16]} />
        <meshBasicMaterial color="#f59e0b" wireframe />
      </mesh>
      
      {/* 3D Label */}
      <Text
        position={[0, 5, 0]}
        fontSize={1.2}
        color="#fbbf24"
        anchorX="center"
        anchorY="middle"
      >
        [ SCENE 3: SYSTEMS BAY ]
      </Text>
    </group>
  );
}
export default SystemsBay;
