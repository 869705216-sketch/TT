import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { TrackingData, ButterflyConfig } from '../types';
import Butterfly from './Butterfly';
import * as THREE from 'three';

interface ExperienceProps {
  trackingData: React.MutableRefObject<TrackingData | null>;
  butterflyConfigs: ButterflyConfig[];
}

const SceneContent: React.FC<ExperienceProps> = ({ trackingData, butterflyConfigs }) => {
  const { viewport } = useThree();

  // We need to map 0-1 video coordinates to the 3D viewport coordinates
  // Video coordinate (0,0) is top-left.
  // Viewport coordinate (0,0) is center.
  
  const mapPosition = (x: number, y: number, depth: number = 0): [number, number, number] => {
    // Flip X for mirror effect
    const screenX = (1 - x) * viewport.width - viewport.width / 2;
    const screenY = -(y * viewport.height - viewport.height / 2);
    return [screenX, screenY, depth];
  };

  const Butterflies = () => {
    const data = trackingData.current;
    if (!data) return null;

    // We assign specific butterflies to specific body parts from the config array
    // Configs might have 5 items.
    // 0 -> Head
    // 1 -> Left Shoulder
    // 2 -> Right Shoulder
    // 3 -> Left Hand
    // 4 -> Right Hand

    return (
      <>
        {/* Head */}
        {data.nose.visibility > 0.5 && butterflyConfigs[0] && (
          <Butterfly 
            config={butterflyConfigs[0]} 
            position={mapPosition(data.nose.x, data.nose.y - 0.15, 0)} // Offset y slightly up for "on head"
            rotation={[0, 0, 0]}
          />
        )}

        {/* Left Shoulder */}
        {data.leftShoulder.visibility > 0.5 && butterflyConfigs[1] && (
          <Butterfly 
            config={butterflyConfigs[1]} 
            position={mapPosition(data.leftShoulder.x, data.leftShoulder.y - 0.05, 0)} 
            rotation={[0, Math.PI / 4, 0]}
          />
        )}

        {/* Right Shoulder */}
        {data.rightShoulder.visibility > 0.5 && butterflyConfigs[2] && (
          <Butterfly 
            config={butterflyConfigs[2]} 
            position={mapPosition(data.rightShoulder.x, data.rightShoulder.y - 0.05, 0)} 
            rotation={[0, -Math.PI / 4, 0]}
          />
        )}

        {/* Left Index (Hand) */}
        {data.leftIndex.visibility > 0.5 && butterflyConfigs[3] && (
          <Butterfly 
            config={butterflyConfigs[3]} 
            position={mapPosition(data.leftIndex.x, data.leftIndex.y, 0.2)} 
            rotation={[0, Math.PI / 2, 0]}
          />
        )}

        {/* Right Index (Hand) */}
        {data.rightIndex.visibility > 0.5 && butterflyConfigs[4] && (
          <Butterfly 
            config={butterflyConfigs[4]} 
            position={mapPosition(data.rightIndex.x, data.rightIndex.y, 0.2)} 
            rotation={[0, -Math.PI / 2, 0]}
          />
        )}
      </>
    );
  };

  return (
    <>
      <ambientLight intensity={0.8} />
      <pointLight position={[10, 10, 10]} intensity={1.5} />
      <pointLight position={[-10, 10, -10]} intensity={0.5} color="blue" />
      <Environment preset="sunset" />
      
      {/* Add some magical floating particles/lights */}
      <group>
        <Lightformer intensity={0.5} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[2, 0.1, 1]} />
        <Lightformer intensity={0.5} rotation-y={Math.PI / 2} position={[5, 1, -1]} scale={[2, 0.1, 1]} />
      </group>

      <Butterflies />
    </>
  );
};

const Experience: React.FC<ExperienceProps> = (props) => {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 50 }}
      gl={{ alpha: true }}
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 10 }}
    >
      <SceneContent {...props} />
    </Canvas>
  );
};

export default Experience;