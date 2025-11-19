
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Style, StyleProjection } from '../types.ts';

interface UmapSceneProps {
  styles: Style[];
  projection: StyleProjection[];
  selectedStyleId: string | null;
  onSelectStyle: (id: string) => void;
  onDeselect: () => void;
  globalOpacity: number;
  globalSize: number;
  showLabels: boolean;
  inspectorPoint: [number, number, number] | null;
  onSetInspectorPoint: (point: [number, number, number] | null) => void;
  isPickerActive?: boolean;
}

// Helper to calculate bounding box of a point cloud safely
const calculateBounds = (points: [number, number, number][]) => {
    if (!points || points.length === 0) return { center: new THREE.Vector3(0,0,0), size: new THREE.Vector3(1,1,1) };

    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

    let validPoints = 0;
    points.forEach(p => {
        if (isNaN(p[0]) || isNaN(p[1]) || isNaN(p[2])) return;
        validPoints++;
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
        if (p[2] < minZ) minZ = p[2];
        if (p[2] > maxZ) maxZ = p[2];
    });

    if (validPoints === 0) return { center: new THREE.Vector3(0,0,0), size: new THREE.Vector3(1,1,1) };

    const center = new THREE.Vector3(
        (minX + maxX) / 2,
        (minY + maxY) / 2,
        (minZ + maxZ) / 2
    );

    const padding = 0.5; 
    const size = new THREE.Vector3(
        Math.max(1, (maxX - minX) + padding),
        Math.max(1, (maxY - minY) + padding),
        Math.max(1, (maxZ - minZ) + padding)
    );

    return { center, size };
};

const StyleCrystal: React.FC<{ 
    style: Style; 
    projection: StyleProjection; 
    selected: boolean; 
    isAnySelected: boolean;
    onSelect: () => void; 
    globalOpacity: number;
    globalSize: number;
}> = ({ style, projection, selected, isAnySelected, onSelect, globalOpacity, globalSize }) => {
    const meshRef = useRef<THREE.Mesh>(null!);
    const [hovered, setHovered] = useState(false);

    const { center, size } = useMemo(() => calculateBounds(projection.samples), [projection]);

    useFrame(() => {
        if (meshRef.current) {
            // Pulse effect
            const pulse = selected ? 1 + Math.sin(Date.now() / 500) * 0.05 : 1;
            const scaleMult = globalSize * 0.5 * pulse;
            
            meshRef.current.scale.lerp(new THREE.Vector3(
                size.x * scaleMult, 
                size.y * scaleMult, 
                size.z * scaleMult
            ), 0.1);
            
            meshRef.current.rotation.y += 0.001;
            meshRef.current.rotation.z += 0.0005;
        }
    });

    // Opacity Logic
    const opacity = useMemo(() => {
        if (selected) return 0.8;
        if (hovered) return 0.6;
        if (isAnySelected) return 0.05;
        return globalOpacity * 0.6;
    }, [selected, hovered, isAnySelected, globalOpacity]);

    return (
        <group position={center}>
            <mesh 
                ref={meshRef}
                onClick={(e) => { e.stopPropagation(); onSelect(); }}
                onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
                onPointerOut={() => setHovered(false)}
            >
                <icosahedronGeometry args={[1, 0]} /> 
                
                <meshStandardMaterial 
                    color={style.color}
                    transparent
                    opacity={opacity}
                    roughness={0.2}
                    metalness={0.8}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    emissive={selected ? style.color : '#000000'}
                    emissiveIntensity={selected ? 0.5 : 0}
                />
            </mesh>

            {/* Use HTML for labels to avoid Suspense/Font loading issues */}
            {(selected || hovered || !isAnySelected) && (
                <Html
                    position={[0, size.y * globalSize * 0.5 + 1, 0]}
                    center
                    distanceFactor={15}
                    zIndexRange={[100, 0]}
                    style={{ pointerEvents: 'none' }}
                >
                    <div className={`
                        px-2 py-1 rounded shadow-lg text-xs font-bold whitespace-nowrap transition-opacity duration-200
                        ${selected 
                            ? 'bg-blue-600 text-white opacity-100 scale-110 z-50 border border-white' 
                            : hovered 
                                ? 'bg-gray-800/90 text-white opacity-100 scale-105 z-40' 
                                : 'bg-gray-900/60 text-gray-300 opacity-70'
                        }
                    `}>
                        {style.name}
                    </div>
                </Html>
            )}
        </group>
    );
};

const UmapScene: React.FC<UmapSceneProps> = ({ styles, projection, selectedStyleId, onSelectStyle, onDeselect, globalOpacity, globalSize, showLabels, inspectorPoint, onSetInspectorPoint, isPickerActive }) => {
    
  const stylesById = useMemo(() => new Map(styles.map(s => [s.id, s])), [styles]);
  const { camera } = useThree();

  useEffect(() => {
      camera.position.set(0, 0, 40);
      camera.lookAt(0, 0, 0);
  }, []);

  return (
    <>
        <color attach="background" args={['#0f172a']} />
        
        <ambientLight intensity={0.6} />
        <spotLight position={[20, 20, 20]} angle={0.25} penumbra={1} intensity={1.5} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.8} color="#3b82f6" />
        
        <mesh onClick={onDeselect}>
            <sphereGeometry args={[200, 32, 32]} />
            <meshBasicMaterial transparent opacity={0} side={THREE.BackSide} />
        </mesh>

        <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} autoRotate={!selectedStyleId} autoRotateSpeed={0.5} makeDefault />
        
        <group raycast={() => null}>
            <Grid args={[40, 40]} fadeDistance={60} infiniteGrid sectionColor="#444" cellColor="#222" />
        </group>

        {projection.map((proj) => {
            const style = stylesById.get(proj.id);
            if (!style) return null;
            
            return (
                <StyleCrystal
                    key={proj.id}
                    style={style}
                    projection={proj}
                    selected={selectedStyleId === style.id}
                    isAnySelected={selectedStyleId !== null}
                    onSelect={() => onSelectStyle(style.id)}
                    globalOpacity={globalOpacity}
                    globalSize={globalSize}
                />
            );
        })}

        {inspectorPoint && (
            <mesh position={inspectorPoint}>
                <sphereGeometry args={[0.3, 16, 16]} />
                <meshStandardMaterial color="#fde047" emissive="#fde047" emissiveIntensity={2} toneMapped={false} />
            </mesh>
        )}
    </>
  );
};

export default UmapScene;
