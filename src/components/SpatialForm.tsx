import * as THREE from 'three';
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, MeshWobbleMaterial, Sphere } from '@react-three/drei';
import { SemanticProfile } from '../services/geminiService';

interface SpatialFormProps {
  profile: SemanticProfile;
  showStructure?: boolean;
}

export function SpatialForm({ profile, showStructure }: SpatialFormProps) {
  const meshRef = useRef<THREE.Group>(null);
  
  // Deterministic mapping based on profile
  const geometryParams = useMemo(() => {
    const { complexity, sentiment, certainty, rhythm, density, ambiguity, flow } = profile;
    
    // Complexity -> Number of sub-elements or branching
    const subElementCount = Math.floor(complexity * 12) + 3;
    
    // Sentiment -> Curvature (Smoothness)
    // We'll use this to affect distortion and material properties
    
    // Certainty -> Symmetry and Scale stability
    
    return {
      subElementCount,
      baseScale: density * 2 + 0.5,
      wobble: (1 - certainty) * 0.5,
      distort: (1 - sentiment) * 0.3,
      speed: flow * 2,
      roughness: complexity * 0.8,
      metalness: certainty * 0.5,
    };
  }, [profile]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();
    
    // Flow affects rotation speed
    meshRef.current.rotation.y = t * 0.1 * profile.flow;
    meshRef.current.rotation.z = t * 0.05 * profile.flow;
    
    // Rhythm affects subtle pulsing
    const pulse = Math.sin(t * profile.rhythm * 5) * 0.05;
    meshRef.current.scale.setScalar(1 + pulse);
  });

  return (
    <group ref={meshRef}>
      <Float speed={2 * profile.flow} rotationIntensity={profile.complexity} floatIntensity={profile.ambiguity * 2}>
        {/* Core Mass */}
        <mesh>
          <icosahedronGeometry args={[geometryParams.baseScale, Math.floor(profile.complexity * 4) + 1]} />
          <MeshDistortMaterial 
            color={profile.sentiment > 0 ? "#e5e5e5" : "#1a1a1a"}
            speed={geometryParams.speed}
            distort={geometryParams.distort}
            radius={1}
            roughness={geometryParams.roughness}
            metalness={geometryParams.metalness}
            transparent
            opacity={1 - profile.ambiguity * 0.5}
            wireframe={showStructure}
          />
        </mesh>

        {/* Structure Hints: Connecting lines if showStructure is true */}
        {showStructure && (
          <mesh scale={[1.1, 1.1, 1.1]}>
            <icosahedronGeometry args={[geometryParams.baseScale, 1]} />
            <meshBasicMaterial color="#000000" wireframe opacity={0.1} transparent />
          </mesh>
        )}

        {/* Sub-elements representing complexity and branching */}
        {Array.from({ length: geometryParams.subElementCount }).map((_, i) => {
          const angle = (i / geometryParams.subElementCount) * Math.PI * 2;
          const radius = geometryParams.baseScale * 1.2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle * (profile.rhythm * 2)) * radius * 0.5;
          const z = Math.sin(angle) * radius;
          
          return (
            <mesh key={i} position={[x, y, z]}>
              <sphereGeometry args={[0.1 + profile.density * 0.2, 16, 16]} />
              <meshStandardMaterial 
                color={profile.sentiment > 0 ? "#ffffff" : "#444444"} 
                emissive={profile.sentiment > 0 ? "#ffffff" : "#000000"}
                emissiveIntensity={profile.certainty * 0.5}
              />
            </mesh>
          );
        })}
        
        {/* Ambiguity Layer: A soft outer shell */}
        {profile.ambiguity > 0.2 && (
          <mesh scale={[1.5, 1.5, 1.5]}>
            <sphereGeometry args={[geometryParams.baseScale, 32, 32]} />
            <meshStandardMaterial 
              color="#ffffff"
              transparent
              opacity={profile.ambiguity * 0.2}
              wireframe={profile.complexity > 0.6}
            />
          </mesh>
        )}
      </Float>
    </group>
  );
}
