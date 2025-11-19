


import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Style } from '../types.ts';

// FIX: `extend` from `react-three-fiber` is now called globally in `index.tsx` to enable using Three.js components in JSX.

interface StyleCubeProps {
  style: Style;
  axisMapping: { x: string; y: string; z: string };
  selected: boolean;
  isAnyStyleSelected: boolean;
  onSelectStyle: (id: string) => void;
  globalOpacity: number;
  globalSize: number;
  density: number;
  densityRange: { min: number; max: number };
  highlightDensity: boolean;
}

const StyleCube: React.FC<StyleCubeProps> = ({ style, axisMapping, selected, isAnyStyleSelected, onSelectStyle, globalOpacity, globalSize, density, densityRange, highlightDensity }) => {
  const { parameters, color } = style;
  const meshRef = useRef<THREE.Mesh>(null!);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null!);

  const isInDensityRange = density >= densityRange.min && density <= densityRange.max;

  const targetOpacity = useMemo(() => {
    const baseOpacity = globalOpacity;
    if (selected) return Math.min(1, baseOpacity + 0.3);

    if (highlightDensity) {
      if (isInDensityRange) {
        return isAnyStyleSelected ? baseOpacity * 0.8 : baseOpacity;
      } else {
        return 0.05; // Dim if outside range
      }
    } else {
      // Filtering is done in parent, so everything here is in range.
      return isAnyStyleSelected ? baseOpacity * 0.2 : baseOpacity;
    }
  }, [selected, isAnyStyleSelected, globalOpacity, isInDensityRange, highlightDensity]);

  useFrame(() => {
    if (meshRef.current) {
        const targetScale = selected ? 1.1 : 1;
        meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
    if (materialRef.current) {
        materialRef.current.opacity = THREE.MathUtils.lerp(materialRef.current.opacity, targetOpacity, 0.1);
    }
  });

  const [position, size] = useMemo(() => {
    const xRange = parameters[axisMapping.x] || { min: 0, max: 0 };
    const yRange = parameters[axisMapping.y] || { min: 0, max: 0 };
    const zRange = parameters[axisMapping.z] || { min: 0, max: 0 };

    const validX = { min: Math.min(xRange.min, xRange.max), max: Math.max(xRange.min, xRange.max) };
    const validY = { min: Math.min(yRange.min, yRange.max), max: Math.max(yRange.min, yRange.max) };
    const validZ = { min: Math.min(zRange.min, zRange.max), max: Math.max(zRange.min, zRange.max) };

    const sizeVec = new THREE.Vector3(
      validX.max - validX.min,
      validY.max - validY.min,
      validZ.max - validZ.min
    ).multiplyScalar(globalSize);

    const posVec = new THREE.Vector3(
      (validX.min + validX.max) / 2,
      (validY.min + validY.max) / 2,
      (validZ.min + validZ.max) / 2
    );

    // Ensure size components are non-zero to avoid rendering issues
    if (sizeVec.x === 0) sizeVec.x = 0.01 * globalSize;
    if (sizeVec.y === 0) sizeVec.y = 0.01 * globalSize;
    if (sizeVec.z === 0) sizeVec.z = 0.01 * globalSize;
    
    return [posVec, sizeVec];
  }, [parameters, axisMapping, globalSize]);

  return (
    <mesh 
      position={position} 
      ref={meshRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelectStyle(style.id);
      }}
    >
      <boxGeometry args={[size.x, size.y, size.z]} />
      <meshStandardMaterial
        ref={materialRef}
        color={color}
        opacity={globalOpacity}
        transparent={true}
        side={THREE.DoubleSide}
        depthWrite={false}
        emissive={selected ? color : '#000000'}
        emissiveIntensity={selected ? 0.6 : 0}
      />
    </mesh>
  );
};

export default StyleCube;
