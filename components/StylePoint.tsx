


import React, { useState, useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Style } from '../types.ts';

// FIX: `extend` from `react-three-fiber` is now called globally in `index.tsx` to enable using Three.js components in JSX.

interface StylePointProps {
  style: Style;
  position: [number, number, number];
  selected: boolean;
  isAnyStyleSelected: boolean;
  onSelectStyle: (id: string) => void;
  globalOpacity: number;
  globalSize: number;
}

const StylePoint: React.FC<StylePointProps> = ({ style, position, selected, isAnyStyleSelected, onSelectStyle, globalOpacity, globalSize }) => {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null!);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null!);

  const targetOpacity = useMemo(() => {
    if (selected) return 1.0;
    if (hovered) return 1.0;
    if (isAnyStyleSelected) return globalOpacity * 0.3;
    return globalOpacity;
  }, [selected, hovered, isAnyStyleSelected, globalOpacity]);

  useFrame(() => {
    if (meshRef.current) {
        const targetScale = selected ? 2.0 : (hovered ? 1.5 : 1.0);
        meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
    if (materialRef.current) {
      materialRef.current.opacity = THREE.MathUtils.lerp(materialRef.current.opacity, targetOpacity, 0.1);
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onSelectStyle(style.id);
      }}
    >
      <sphereGeometry args={[0.25 * globalSize, 32, 32]} />
      <meshStandardMaterial 
        ref={materialRef}
        color={style.color}
        roughness={0.5}
        metalness={0.1}
        transparent
        opacity={globalOpacity}
        emissive={selected ? style.color : '#000000'}
        emissiveIntensity={selected ? 0.7 : 0}
      />
      {(hovered || selected) && (
        <Html distanceFactor={10} zIndexRange={[100, 0]}>
          <div 
            className="bg-gray-900/80 backdrop-blur-sm text-white text-xs font-bold p-2 rounded-md shadow-lg pointer-events-none"
            style={{ transform: 'translate(-50%, -150%)' }}
          >
            {style.name}
          </div>
        </Html>
      )}
    </mesh>
  );
};

export default StylePoint;
