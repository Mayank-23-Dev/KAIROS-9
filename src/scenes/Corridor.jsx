import React from 'react';
import { Text } from '@react-three/drei';
import { useStation } from '../store/useStation';

export function Corridor() {
  const scrollProgress = useStation((state) => state.scrollProgress);

  if (scrollProgress < 0.15) return null;

  return (
    <group position={[0, 0, 10]}>
      {/* Narrow Corridor Box */}
      <mesh>
        <boxGeometry args={[4, 4, 20]} />
        <meshBasicMaterial color="#10b981" wireframe />
      </mesh>
      
      {/* 3D Label */}
      <Text
        position={[0, 3, 0]}
        fontSize={1.2}
        color="#34d399"
        anchorX="center"
        anchorY="middle"
      >
        [ SCENE 2: THE CORRIDOR ]
      </Text>
    </group>
  );
}
export default Corridor;
