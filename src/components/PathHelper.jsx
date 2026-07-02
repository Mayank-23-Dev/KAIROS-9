import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { useMemo } from 'react';
import { cameraPathPoints } from './CameraRig';

export function PathHelper() {
  const points = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(cameraPathPoints, false);
    return curve.getPoints(200);
  }, []);

  return (
    <Line
      points={points}
      color="#3b82f6" // A nice high-tech cyan/blue line to represent the drone path
      lineWidth={1.5}
      opacity={0.4}
      transparent
    />
  );
}
