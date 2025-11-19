import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { Style, Axis } from '../types.ts';

type ProjectionPlane = 'xy' | 'yz' | 'xz';

interface Scene2DProps {
  styles: Style[];
  axes: Axis[];
  axisMapping: { x: string; y: string; z: string };
  selectedStyleId: string | null;
  onSelectStyle: (id: string) => void;
  onDeselect: () => void;
  globalOpacity: number;
  projectionPlane: ProjectionPlane;
  onProjectionPlaneChange: (plane: ProjectionPlane) => void;
  inspectorPoint: [number, number, number] | null;
  onSetInspectorPoint: (point: [number, number, number] | null) => void;
  isPickerActive?: boolean;
  styleDensities: Map<string, number>;
  densityRange: { min: number; max: number };
  highlightDensity: boolean;
}


const Scene2D: React.FC<Scene2DProps> = ({ styles, axes, axisMapping, selectedStyleId, onSelectStyle, onDeselect, globalOpacity, projectionPlane, onProjectionPlaneChange, inspectorPoint, onSetInspectorPoint, isPickerActive, styleDensities, densityRange, highlightDensity }) => {
  const svgContainerRef = useRef<HTMLDivElement>(null);
  const [svgSize, setSvgSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const resizeObserver = new ResizeObserver(entries => {
      if (entries[0]) {
        const { width, height } = entries[0].contentRect;
        setSvgSize({ width, height });
      }
    });

    if (svgContainerRef.current) {
      resizeObserver.observe(svgContainerRef.current);
    }

    return () => resizeObserver.disconnect();
  }, []);

  const getAxis = (axisId: string) => axes.find(a => a.id === axisId);

  const { axisH, axisV, data: memoizedData } = useMemo(() => {
    let axisHId: string, axisVId: string;

    switch (projectionPlane) {
      case 'yz':
        axisHId = axisMapping.y;
        axisVId = axisMapping.z;
        break;
      case 'xz':
        axisHId = axisMapping.x;
        axisVId = axisMapping.z;
        break;
      case 'xy':
      default:
        axisHId = axisMapping.x;
        axisVId = axisMapping.y;
        break;
    }

    const filteredData = styles.map(style => {
      const hRange = style.parameters[axisHId] || { min: 0, max: 0 };
      const vRange = style.parameters[axisVId] || { min: 0, max: 0 };

      return {
        id: style.id,
        name: style.name,
        color: style.color,
        hMin: Math.min(hRange.min, hRange.max),
        hMax: Math.max(hRange.min, hRange.max),
        vMin: Math.min(vRange.min, vRange.max),
        vMax: Math.max(vRange.min, vRange.max),
      };
    });

    return {
      axisH: getAxis(axisHId),
      axisV: getAxis(axisVId),
      data: filteredData
    };
  }, [projectionPlane, styles, axes, axisMapping]);

  const finalData = useMemo(() => {
    const dataWithDensity = memoizedData.map(d => ({
        ...d,
        density: styleDensities.get(d.id) ?? 0,
    }));

    const processedData = dataWithDensity.filter(d => {
        if (highlightDensity) return true; // show all in highlight mode
        return d.density >= densityRange.min && d.density <= densityRange.max;
    });

    if (!selectedStyleId) return processedData;

    const sorted = [...processedData];
    sorted.sort((a, b) => {
        if (a.id === selectedStyleId) return 1;
        if (b.id === selectedStyleId) return -1;
        return 0;
    });
    return sorted;
  }, [memoizedData, styleDensities, densityRange, highlightDensity, selectedStyleId]);
  
  const PADDING = { top: 20, right: 20, bottom: 50, left: 60 };
  const chartWidth = svgSize.width - PADDING.left - PADDING.right;
  const chartHeight = svgSize.height - PADDING.top - PADDING.bottom;

  const scaleX = (val: number) => PADDING.left + (val / 10) * chartWidth;
  const scaleY = (val: number) => PADDING.top + chartHeight - (val / 10) * chartHeight; // Invert Y
  
  const unscaleX = (px: number) => {
      if (chartWidth === 0) return 0;
      const val = ((px - PADDING.left) / chartWidth) * 10;
      return Math.max(0, Math.min(10, val));
  };
  const unscaleY = (py: number) => {
      if (chartHeight === 0) return 0;
      const val = 10 - (((py - PADDING.top) / chartHeight) * 10);
      return Math.max(0, Math.min(10, val));
  };
  
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isPickerActive) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const dataX = unscaleX(x);
    const dataY = unscaleY(y);

    if (x < PADDING.left || x > svgSize.width - PADDING.right || y < PADDING.top || y > svgSize.height - PADDING.bottom) {
        return; // Clicked outside chart area
    }
    
    let point: [number, number, number] = [0, 0, 0];
    switch (projectionPlane) {
        case 'xy': point = [dataX, dataY, 5]; break;
        case 'yz': point = [5, dataX, dataY]; break;
        case 'xz': point = [dataX, 5, dataY]; break;
    }
    onSetInspectorPoint(point);
  };

  let inspectorCoords: { x: number; y: number } | null = null;
  if (inspectorPoint) {
      switch (projectionPlane) {
          case 'xy': inspectorCoords = { x: inspectorPoint[0], y: inspectorPoint[1] }; break;
          case 'yz': inspectorCoords = { x: inspectorPoint[1], y: inspectorPoint[2] }; break;
          case 'xz': inspectorCoords = { x: inspectorPoint[0], y: inspectorPoint[2] }; break;
      }
  }


  return (
    <div className={`w-full h-full bg-[#111827] flex flex-col text-white ${isPickerActive ? 'cursor-crosshair' : ''}`} onClick={onDeselect}>
      <div className="flex-shrink-0 p-2 flex justify-center items-center gap-4 bg-gray-800/50" onClick={e => e.stopPropagation()}>
        <span className="text-sm font-semibold">Плоскость Проекции:</span>
        <div className="flex gap-2">
            {(['xy', 'yz', 'xz'] as ProjectionPlane[]).map(plane => (
              <button
                key={plane}
                onClick={() => onProjectionPlaneChange(plane)}
                className={`px-3 py-1 text-sm rounded transition-colors ${projectionPlane === plane ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'}`}
                aria-pressed={projectionPlane === plane}
              >
                {plane.toUpperCase()}
              </button>
            ))}
        </div>
      </div>
      <div ref={svgContainerRef} className="flex-grow w-full h-full">
        {svgSize.width > 0 && chartWidth > 0 && chartHeight > 0 && (
          <svg width={svgSize.width} height={svgSize.height} aria-labelledby="projection-title" role="img" onClick={handleSvgClick}>
            <title id="projection-title">2D projection of styles on the {axisH?.name} and {axisV?.name} axes.</title>
            {/* Grid lines and labels */}
            <g stroke="#4a4a4a" strokeWidth="0.5">
              {Array.from({ length: 11 }).map((_, i) => (
                <g key={`grid-${i}`}>
                  {/* Vertical grid line */}
                  <line x1={scaleX(i)} y1={PADDING.top} x2={scaleX(i)} y2={PADDING.top + chartHeight} />
                  <text x={scaleX(i)} y={PADDING.top + chartHeight + 15} textAnchor="middle" fill="#9ca3af" fontSize="10">{i}</text>
                  
                  {/* Horizontal grid line */}
                  <line x1={PADDING.left} y1={scaleY(i)} x2={PADDING.left + chartWidth} y2={scaleY(i)} />
                  <text x={PADDING.left - 10} y={scaleY(i)} dy="0.32em" textAnchor="end" fill="#9ca3af" fontSize="10">{i}</text>
                </g>
              ))}
            </g>

            {/* Data rectangles */}
            <g>
              {finalData.map(d => {
                  const isInRange = d.density >= densityRange.min && d.density <= densityRange.max;
                  let fillOpacity;

                  if (highlightDensity && !isInRange) {
                    fillOpacity = 0.05;
                  } else if (selectedStyleId !== null && d.id !== selectedStyleId) {
                    fillOpacity = (globalOpacity + 0.1) * 0.3;
                  } else {
                    fillOpacity = globalOpacity + 0.1;
                  }

                  const stroke = d.id === selectedStyleId ? '#fde047' : (highlightDensity && !isInRange) ? '#555' : d.color;
                  const strokeWidth = d.id === selectedStyleId ? 2.5 : 1;

                  return (
                    <rect
                      key={d.id}
                      x={scaleX(d.hMin)}
                      y={scaleY(d.vMax)}
                      width={Math.max(0.5, scaleX(d.hMax) - scaleX(d.hMin))}
                      height={Math.max(0.5, scaleY(d.vMin) - scaleY(d.vMax))}
                      fill={d.color}
                      fillOpacity={fillOpacity}
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      style={{ transition: 'all 0.2s ease-in-out', cursor: 'pointer' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectStyle(d.id);
                      }}
                    >
                      <title>{`${d.name}\n${axisH?.name}: ${d.hMin.toFixed(1)}-${d.hMax.toFixed(1)}\n${axisV?.name}: ${d.vMin.toFixed(1)}-${d.vMax.toFixed(1)}\nПлотность: ${d.density}`}</title>
                    </rect>
                  )
              })}
            </g>

             {inspectorCoords && (
                <circle 
                  cx={scaleX(inspectorCoords.x)} 
                  cy={scaleY(inspectorCoords.y)}
                  r="5" 
                  fill="none" 
                  stroke="#fde047" 
                  strokeWidth="2"
                  className="pointer-events-none"
                />
            )}

            {/* Axis Labels */}
            <text
              x={PADDING.left + chartWidth / 2}
              y={svgSize.height - 10}
              textAnchor="middle"
              fill="#e5e7eb"
              fontSize="14"
              fontWeight="bold"
            >
              {axisH?.name || 'N/A'}
            </text>
            <text
              transform={`translate(20, ${PADDING.top + chartHeight / 2}) rotate(-90)`}
              textAnchor="middle"
              fill="#e5e7eb"
              fontSize="14"
              fontWeight="bold"
            >
              {axisV?.name || 'N/A'}
            </text>
          </svg>
        )}
      </div>
    </div>
  );
};

export default Scene2D;
