import React from 'react';
import { Text } from '@react-three/drei';
import { useStation } from '../store/useStation';

export function ObservationDeck() {
  const scrollProgress = useStation((state) => state.scrollProgress);

  if (scrollProgress < 0.60) return null;

  return (
    <group position={[50, 3, -35]}>
      {/* Observation Deck Chamber Placeholder */}
      <mesh>
        <boxGeometry args={[15, 8, 15]} />
        <meshBasicMaterial color="#ec4899" wireframe />
      </mesh>
      
      {/* 3D Label */}
      <Text
        position={[0, 5, 0]}
        fontSize={1.2}
        color="#f472b6"
        anchorX="center"
        anchorY="middle"
      >
        [ SCENE 4: OBSERVATION DECK ]
      </Text>
    </group>
  );
}
export default ObservationDeck;
