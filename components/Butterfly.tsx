import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Color, DoubleSide, MathUtils } from 'three';
import { ButterflyConfig } from '../types';

interface ButterflyProps {
  config: ButterflyConfig;
  position: [number, number, number];
  rotation?: [number, number, number];
}

const Butterfly: React.FC<ButterflyProps> = ({ config, position, rotation = [0, 0, 0] }) => {
  const leftWingRef = useRef<Mesh>(null);
  const rightWingRef = useRef<Mesh>(null);
  const bodyRef = useRef<Mesh>(null);
  const groupRef = useRef<any>(null); // Using any for group to avoid complex type casting in spring

  // Random offset for flapping phase so they don't all flap in sync perfectly
  const randomPhase = useMemo(() => Math.random() * 100, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const flap = Math.sin(t * 15 * config.flapSpeed + randomPhase);
    
    // Animate wings
    if (leftWingRef.current) {
      leftWingRef.current.rotation.y = flap * 0.5 + 0.2;
    }
    if (rightWingRef.current) {
      rightWingRef.current.rotation.y = -flap * 0.5 - 0.2;
    }

    // Floating motion for the whole group (bobbing up and down slightly)
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 2 + randomPhase) * 0.05;
      groupRef.current.position.x = MathUtils.lerp(groupRef.current.position.x, position[0], 0.1);
      groupRef.current.position.z = MathUtils.lerp(groupRef.current.position.z, position[2], 0.1);
      
      // Gentle rotation to face slightly different directions
      groupRef.current.rotation.x = MathUtils.lerp(groupRef.current.rotation.x, rotation[0], 0.1);
      groupRef.current.rotation.y = MathUtils.lerp(groupRef.current.rotation.y, rotation[1], 0.1);
      groupRef.current.rotation.z = MathUtils.lerp(groupRef.current.rotation.z, rotation[2], 0.1);
    }
  });

  const wingGeometry = useMemo(() => {
     // Simple procedural wing shape could be done here, but Plane is easiest for code gen
     return <planeGeometry args={[0.5, 0.8, 2, 2]} />;
  }, []);

  return (
    <group ref={groupRef} position={position} scale={[config.size, config.size, config.size]}>
        
      {/* Body */}
      <mesh ref={bodyRef} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.03, 0.4, 8]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>

      {/* Left Wing Container (Pivot point) */}
      <group position={[0, 0, 0]}> 
        <mesh 
          ref={leftWingRef} 
          position={[-0.25, 0, 0]} 
          rotation={[0, 0.2, 0]}
        >
           <planeGeometry args={[0.5, 0.8]} />
           <meshStandardMaterial 
             color={config.primaryColor} 
             emissive={config.secondaryColor}
             emissiveIntensity={0.5}
             side={DoubleSide} 
             transparent
             opacity={0.9}
           />
           {/* Decorative sub-wing for shape variety */}
           <mesh position={[0.1, -0.3, 0.01]} scale={[0.8, 0.6, 1]}>
              <circleGeometry args={[0.2, 16]} />
              <meshBasicMaterial color={config.secondaryColor} />
           </mesh>
        </mesh>
      </group>

      {/* Right Wing Container */}
      <group position={[0, 0, 0]}>
        <mesh 
          ref={rightWingRef} 
          position={[0.25, 0, 0]} 
          rotation={[0, -0.2, 0]}
        >
          <planeGeometry args={[0.5, 0.8]} />
          <meshStandardMaterial 
            color={config.primaryColor} 
             emissive={config.secondaryColor}
             emissiveIntensity={0.5}
            side={DoubleSide} 
            transparent
            opacity={0.9}
          />
           <mesh position={[-0.1, -0.3, 0.01]} scale={[0.8, 0.6, 1]}>
              <circleGeometry args={[0.2, 16]} />
              <meshBasicMaterial color={config.secondaryColor} />
           </mesh>
        </mesh>
      </group>
    </group>
  );
};

export default Butterfly;