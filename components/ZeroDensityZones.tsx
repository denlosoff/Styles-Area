import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instances, Instance } from '@react-three/drei';
import type { Style } from '../types.ts';

interface ZeroDensityZonesProps {
    styles: Style[];
    axisMapping: { x: string; y: string; z: string };
    isVisible: boolean;
}

const RESOLUTION = 10;
const STEP = 10 / RESOLUTION;

const ZeroDensityZones: React.FC<ZeroDensityZonesProps> = ({ styles, axisMapping, isVisible }) => {
    const emptyPoints = useMemo(() => {
        if (!isVisible) return [];

        const points: THREE.Vector3[] = [];
        const halfStep = STEP / 2;

        for (let i = 0; i < RESOLUTION; i++) {
            for (let j = 0; j < RESOLUTION; j++) {
                for (let k = 0; k < RESOLUTION; k++) {
                    const point = new THREE.Vector3(
                        i * STEP + halfStep,
                        j * STEP + halfStep,
                        k * STEP + halfStep
                    );

                    let isInside = false;
                    for (const style of styles) {
                        const xRange = style.parameters[axisMapping.x] || { min: -1, max: -1 };
                        const yRange = style.parameters[axisMapping.y] || { min: -1, max: -1 };
                        const zRange = style.parameters[axisMapping.z] || { min: -1, max: -1 };

                        if (
                            point.x >= xRange.min && point.x <= xRange.max &&
                            point.y >= yRange.min && point.y <= yRange.max &&
                            point.z >= zRange.min && point.z <= zRange.max
                        ) {
                            isInside = true;
                            break;
                        }
                    }

                    if (!isInside) {
                        points.push(point);
                    }
                }
            }
        }
        return points;
    }, [styles, axisMapping, isVisible]);

    if (!isVisible || emptyPoints.length === 0) return null;

    return (
        <Instances limit={emptyPoints.length} range={emptyPoints.length}>
            <boxGeometry args={[0.2, 0.2, 0.2]} />
            <meshStandardMaterial color="#555555" transparent opacity={0.3} depthWrite={false} />
            {emptyPoints.map((pos, i) => (
                <Instance key={i} position={pos} />
            ))}
        </Instances>
    );
};

export default ZeroDensityZones;
