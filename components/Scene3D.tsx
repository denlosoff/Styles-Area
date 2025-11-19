
import React, { Suspense, useMemo, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import type { Style, Axis, Range } from '../types.ts';
import StyleCube from './StyleCube.tsx';
import ZeroDensityZones from './ZeroDensityZones.tsx';

interface Scene3DProps {
  styles: Style[];
  axes: Axis[];
  axisMapping: { x: string; y: string; z: string };
  selectedStyleId: string | null;
  onSelectStyle: (id: string) => void;
  onDeselect: () => void;
  globalOpacity: number;
  globalSize: number;
  showLabels: boolean;
  inspectorPoint: [number, number, number] | null;
  onSetInspectorPoint: (point: [number, number, number] | null) => void;
  isPickerActive?: boolean;
  styleDensities: Map<string, number>;
  densityRange: { min: number; max: number };
  highlightDensity: boolean;
  showZeroDensityZones: boolean;
}

const AxisLabel: React.FC<{ position: [number, number, number]; label: string; color: string }> = ({ position, label, color }) => (
    <Billboard position={position}>
        <Text
            color={color}
            fontSize={0.5}
            anchorX="center"
            anchorY="middle"
        >
            {label}
        </Text>
    </Billboard>
);

const SceneClickHandler: React.FC<{isPickerActive: boolean, onSetInspectorPoint: (point: [number, number, number] | null) => void}> = ({ isPickerActive, onSetInspectorPoint }) => {
    return (
        <mesh
            visible={false}
            position={[5,5,-0.1]}
            onClick={(e) => {
                if (!isPickerActive) return;
                e.stopPropagation();

                const pos = e.point;
                 const clampedPoint: [number, number, number] = [
                    Math.max(0, Math.min(10, pos.x)),
                    Math.max(0, Math.min(10, pos.y)),
                    Math.max(0, Math.min(10, pos.z)),
                ];
                onSetInspectorPoint(clampedPoint);
            }}
        >
            <planeGeometry args={[100, 100]} />
            <meshBasicMaterial transparent opacity={0} />
        </mesh>
    );
};


const Scene3D: React.FC<Scene3DProps> = ({ styles, axes, axisMapping, selectedStyleId, onSelectStyle, onDeselect, globalOpacity, globalSize, showLabels, inspectorPoint, onSetInspectorPoint, isPickerActive, styleDensities, densityRange, highlightDensity, showZeroDensityZones }) => {
    
  const getAxisName = (axisId: string) => axes.find(a => a.id === axisId)?.name || '';
  const isAnyStyleSelected = selectedStyleId !== null;

  const { camera } = useThree();

  useEffect(() => {
      camera.position.set(10, 10, 10);
      camera.lookAt(0, 0, 0);
  }, [camera]);

  const visibleStyles = useMemo(() => {
    return styles.filter(style => {
        if (highlightDensity) return true;
        const density = styleDensities.get(style.id) ?? 0;
        return density >= densityRange.min && density <= densityRange.max;
    });
  }, [styles, styleDensities, densityRange, highlightDensity]);


  return (
    <>
        <color attach="background" args={['#111827']} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[10, 15, 5]} intensity={1.5} />
        
        <mesh onClick={onDeselect}>
            <sphereGeometry args={[100, 32, 32]} />
            <meshBasicMaterial transparent opacity={0} side={THREE.BackSide} />
        </mesh>

        <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} makeDefault />
        
        <group raycast={() => null}>
            <Grid 
                args={[20, 20]} 
                cellSize={1} 
                cellColor="#666" 
                sectionSize={5} 
                sectionColor="#00aeff"
                fadeDistance={40}
                infiniteGrid
            />
            
            <axesHelper args={[11]} />
            {showLabels && (
                <>
                    <AxisLabel position={[12, 0, 0]} label={getAxisName(axisMapping.x)} color="red" />
                    <AxisLabel position={[0, 12, 0]} label={getAxisName(axisMapping.y)} color="green" />
                    <AxisLabel position={[0, 0, 12]} label={getAxisName(axisMapping.z)} color="blue" />
                </>
            )}
        </group>
        
        {inspectorPoint && (
            <mesh position={inspectorPoint}>
                <sphereGeometry args={[0.15, 16, 16]} />
                <meshStandardMaterial color="#fde047" emissive="#fde047" emissiveIntensity={2} toneMapped={false} />
            </mesh>
        )}
        
        {isPickerActive && onSetInspectorPoint && <SceneClickHandler isPickerActive={isPickerActive} onSetInspectorPoint={onSetInspectorPoint} />}

        {visibleStyles.map(style => {
            const density = styleDensities.get(style.id) ?? 0;
            return (
                <StyleCube 
                    key={style.id} 
                    style={style} 
                    axisMapping={axisMapping} 
                    selected={style.id === selectedStyleId}
                    isAnyStyleSelected={isAnyStyleSelected}
                    onSelectStyle={onSelectStyle}
                    globalOpacity={globalOpacity}
                    globalSize={globalSize}
                    density={density}
                    densityRange={densityRange}
                    highlightDensity={highlightDensity}
                />
            )
        })}

        <ZeroDensityZones 
            styles={styles} 
            axisMapping={axisMapping} 
            isVisible={showZeroDensityZones} 
        />
    </>
  );
};

export default Scene3D;
