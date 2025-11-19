
import React, { useState, useEffect, useMemo } from 'react';
import { icons } from './icons.tsx';
import type { Style, Axis, StyleProjection } from '../types.ts';

type ViewMode = '3d' | '2d' | 'umap';

interface PointInspectorProps {
    styles: Style[];
    axisMapping: { x: string; y: string; z: string };
    projection: StyleProjection[] | null;
    viewMode: ViewMode;
    inspectorPoint: [number, number, number] | null;
    onSetInspectorPoint: (point: [number, number, number] | null) => void;
    onSelectStyle: (id: string) => void;
    isPickerActive?: boolean;
    onTogglePicker?: () => void;
}

const PointInspector: React.FC<PointInspectorProps> = ({
    styles,
    axisMapping,
    projection,
    viewMode,
    inspectorPoint,
    onSetInspectorPoint,
    onSelectStyle,
    isPickerActive,
    onTogglePicker
}) => {
    const [coords, setCoords] = useState({ x: '5', y: '5', z: '5' });

    useEffect(() => {
        if (inspectorPoint) {
            setCoords({
                x: inspectorPoint[0].toFixed(2),
                y: inspectorPoint[1].toFixed(2),
                z: inspectorPoint[2].toFixed(2),
            });
        }
    }, [inspectorPoint]);

    const handleCoordChange = (axis: 'x' | 'y' | 'z', value: string) => {
        const newCoords = { ...coords, [axis]: value };
        setCoords(newCoords);
        const numX = parseFloat(newCoords.x);
        const numY = parseFloat(newCoords.y);
        const numZ = parseFloat(newCoords.z);
        if (!isNaN(numX) && !isNaN(numY) && !isNaN(numZ)) {
            onSetInspectorPoint([numX, numY, numZ]);
        }
    };

    const containingStyles = useMemo(() => {
        if (!inspectorPoint) return [];
        const [px, py, pz] = inspectorPoint;

        if (viewMode === '3d' || viewMode === '2d') {
            const axisX = axisMapping.x;
            const axisY = axisMapping.y;
            const axisZ = axisMapping.z;
            return styles.filter(style => {
                const xRange = style.parameters[axisX] ?? { min: 0, max: 0 };
                const yRange = style.parameters[axisY] ?? { min: 0, max: 0 };
                const zRange = style.parameters[axisZ] ?? { min: 0, max: 0 };
                const inX = px >= xRange.min && px <= xRange.max;
                const inY = py >= yRange.min && py <= yRange.max;
                const inZ = pz >= zRange.min && pz <= zRange.max;
                return inX && inY && inZ;
            });
        }

        if (viewMode === 'umap' && projection) {
            // Use distances to Centroids
            const distances = projection.map(p => {
                const [sx, sy, sz] = p.centroid;
                const dist = Math.sqrt((px-sx)**2 + (py-sy)**2 + (pz-sz)**2);
                return { styleId: p.id, distance: dist };
            });
            distances.sort((a, b) => a.distance - b.distance);
            const closestIds = distances.slice(0, 3).map(d => d.styleId);
            const stylesById = new Map(styles.map(s => [s.id, s]));
            return closestIds.map(id => stylesById.get(id)).filter((s): s is Style => !!s);
        }

        return [];
    }, [inspectorPoint, viewMode, styles, axisMapping, projection]);

    return (
        <div className="space-y-4 pt-4 border-t border-gray-700">
            <h2 className="text-lg font-semibold text-gray-300">Инспектор Точки</h2>
            <div className="p-3 bg-gray-900/50 rounded-lg space-y-3">
                <div className="space-y-3">
                    {(['x', 'y', 'z'] as const).map(axis => (
                        <div key={axis}>
                            <div className="flex justify-between items-baseline mb-1">
                                <label className="text-sm font-medium text-gray-300 uppercase">{axis}</label>
                                <span className="text-sm font-mono text-gray-400">{parseFloat(coords[axis]).toFixed(2)}</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="10"
                                step="0.1"
                                value={coords[axis]}
                                onChange={e => handleCoordChange(axis, e.target.value)}
                                className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                                aria-label={`${axis} coordinate`}
                            />
                        </div>
                    ))}
                </div>
                {onTogglePicker && (
                    <button 
                        onClick={onTogglePicker}
                        className={`w-full text-sm font-bold py-2 px-4 rounded-md flex items-center justify-center gap-2 transition-all ${isPickerActive ? 'bg-blue-600 text-white ring-2 ring-blue-400' : 'bg-gray-700 hover:bg-gray-600 text-white'}`}
                    >
                        <icons.Crosshairs className="w-5 h-5" />
                        <span>{isPickerActive ? 'Выберите точку...' : 'Выбрать точку'}</span>
                    </button>
                )}
            </div>
            <div>
                <h3 className="font-semibold text-gray-400 text-sm mb-2">
                    {viewMode === 'umap' ? 'Ближайшие стили:' : 'Содержащие стили:'} ({containingStyles.length})
                </h3>
                <div className="max-h-32 overflow-y-auto space-y-1 pr-2 text-sm">
                    {containingStyles.length > 0 ? (
                        containingStyles.map(style => (
                            <div 
                                key={style.id}
                                onClick={() => onSelectStyle(style.id)}
                                className="flex items-center gap-2 p-1.5 bg-gray-700/50 rounded-md cursor-pointer hover:bg-gray-700"
                            >
                                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{backgroundColor: style.color}}></span>
                                <span className="truncate">{style.name}</span>
                            </div>
                        ))
                    ) : (
                        <p className="text-xs text-gray-500 italic p-2 text-center">
                            {inspectorPoint ? 'Стили не найдены.' : 'Укажите точку для анализа.'}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PointInspector;
