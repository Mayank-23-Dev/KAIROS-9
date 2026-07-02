import React from 'react';
import { Text } from '@react-three/drei';

export function StationExterior() {
  return (
    <group position={[0, 13, 55]}>
      {/* Station Exterior Placeholder Box */}
      <mesh>
        <boxGeometry args={[15, 8, 10]} />
        <meshBasicMaterial color="#4b5563" wireframe />
      </mesh>
      
      {/* 3D Label */}
      <Text
        position={[0, 6, 0]}
        fontSize={1.5}
        color="#9ca3af"
        anchorX="center"
        anchorY="middle"
      >
        [ SCENE 0: STATION EXTERIOR ]
      </Text>
    </group>
  );
}
export default StationExterior;
