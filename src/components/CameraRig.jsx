import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScroll } from '@react-three/drei';
import * as THREE from 'three';
import { useStation } from '../store/useStation';

// Define the camera path control points exactly through the 5 key locations.
export const cameraPathPoints = [
  new THREE.Vector3(0, 15, 60),    // Station Exterior Start
  new THREE.Vector3(0, 5, 30),     // Airlock Approach
  new THREE.Vector3(0, 0, 10),     // Docking Bay Entrance
  new THREE.Vector3(0, 0, -10),    // Corridor Start
  new THREE.Vector3(0, 0, -35),    // Corridor End
  new THREE.Vector3(15, -2, -50),  // Systems Bay Center
  new THREE.Vector3(35, 0, -50),   // Tube Connector
  new THREE.Vector3(50, 3, -35)    // Observation Deck Final
];

export function CameraRig() {
  const scroll = useScroll();
  const setScrollProgress = useStation((state) => state.setScrollProgress);
  const setCurrentSceneLabel = useStation((state) => state.setCurrentSceneLabel);
  const setCameraTelemetry = useStation((state) => state.setCameraTelemetry);
  const introCompleted = useStation((state) => state.introCompleted);

  // Create the smooth CatmullRomCurve3 path
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3(cameraPathPoints, false); // false = not closed loop
  }, []);

  useFrame((state) => {
    let scrollProgress = 0;
    
    if (introCompleted) {
      // scroll.offset can go outside [0, 1] during elastic scroll bounce.
      // We clamp it to prevent negative values in HUD and out-of-bounds index crashes in Three.js.
      scrollProgress = Math.max(0, Math.min(1, scroll.offset));
    } else {
      // Gate scrolling: force container scroll height and offset to 0
      if (scroll.el) {
        scroll.el.scrollTop = 0;
      }
      scroll.offset = 0;
    }
    
    // Update store state
    setScrollProgress(scrollProgress);

    // Map scrollProgress to Scene Labels as specified in the ranges of Section 3:
    // Scene 0 - Station Exterior (0.00–0.10)
    // Scene 1 - Docking Bay (0.10–0.22)
    // Scene 2 - Corridor (0.22–0.42)
    // Scene 3 - Systems Bay (0.42–0.72)
    // Scene 4 - Observation Deck (0.72–1.00)
    let currentScene = 'Station Exterior';
    if (scrollProgress >= 0.72) {
      currentScene = 'Observation Deck';
    } else if (scrollProgress >= 0.42) {
      currentScene = 'Systems Bay';
    } else if (scrollProgress >= 0.22) {
      currentScene = 'Corridor';
    } else if (scrollProgress >= 0.10) {
      currentScene = 'Docking Bay';
    }
    setCurrentSceneLabel(currentScene);

    // Get current camera position and target position ahead on the curve
    const point = curve.getPointAt(scrollProgress);
    
    // lookAtPoint is slightly ahead, capped at 1.0. 
    // We look slightly further ahead (0.03) to ensure stable orientation.
    const lookAtPoint = curve.getPointAt(Math.min(scrollProgress + 0.03, 1));

    // Runtime telemetry log when near t = 0.12 (Docking Bay region, outside all boxes)
    if (Math.abs(scrollProgress - 0.12) < 0.002) {
      console.warn(`[TELEMETRY] t=${scrollProgress.toFixed(4)} | Cam Pos: [${point.x.toFixed(2)}, ${point.y.toFixed(2)}, ${point.z.toFixed(2)}] | LookAt: [${lookAtPoint.x.toFixed(2)}, ${lookAtPoint.y.toFixed(2)}, ${lookAtPoint.z.toFixed(2)}]`);
    }

    // Set un-swayed camera position and compute orientation first to prevent rotation jitter
    state.camera.position.copy(point);
    state.camera.lookAt(lookAtPoint);

    // Procedural drone sway (slow, randomized sinusoidal offset on x/y/z)
    const time = state.clock.getElapsedTime();
    const swayX = Math.sin(time * 0.8) * 0.12;
    const swayY = Math.cos(time * 0.6) * 0.12;
    const swayZ = Math.sin(time * 0.4) * 0.05;

    // Apply translation sway offset AFTER lookAt to keep orientation perfectly smooth
    state.camera.position.add(new THREE.Vector3(swayX, swayY, swayZ));

    // Update live telemetry in store
    setCameraTelemetry(state.camera.position, lookAtPoint);
  });

  return null;
}
