import React, { useState, useMemo } from 'react';
import type { Style, Axis } from '../types.ts';

interface Projection2DProps {
  styles: Style[];
  axes: Axis[];
  axisMapping: { x: string; y: string; z: string };
}

type ProjectionPlane = 'xy' | 'yz' | 'xz';

const Projection2D: React.FC<Projection2DProps> = ({ styles, axes, axisMapping }) => {
  const [projectionPlane, setProjectionPlane] = useState<ProjectionPlane>('xy');
  
  const getAxis = (axisId: string) => axes.find(a => a.id === axisId);

  const { axisH, axisV, data } = useMemo(() => {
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
        opacity: style.opacity,
        hMin: Math.min(hRange.min, hRange.max),
        hMax: Math.max(hRange.min, hRange.max),
        vMin: Math.min(vRange.min, vRange.max),
        vMax: Math.max(vRange.min, vRange.max),
      };
    }).filter(d => (d.hMax - d.hMin > 0) || (d.vMax - d.vMin > 0)); // allow lines to be drawn

    return {
      axisH: getAxis(axisHId),
      axisV: getAxis(axisVId),
      data: filteredData
    };
  }, [projectionPlane, styles, axes, axisMapping]);

  const SVG_SIZE = 240;
  const PADDING = 25;
  const CHART_AREA_SIZE = SVG_SIZE - PADDING - 10;

  const scale = (val: number) => PADDING + (val / 10) * (CHART_AREA_SIZE - PADDING);

  return (
    <div className="absolute bottom-4 right-4 w-64 h-64 bg-gray-800/80 backdrop-blur-sm border border-gray-600 rounded-lg p-2 flex flex-col shadow-xl text-white font-sans">
      <div className="flex justify-between items-center mb-1 px-1">
          <h3 className="text-sm font-bold text-gray-300">2D Projection</h3>
          <div className="flex gap-1">
            {(['xy', 'yz', 'xz'] as ProjectionPlane[]).map(plane => (
              <button
                key={plane}
                onClick={() => setProjectionPlane(plane)}
                className={`px-2 py-0.5 text-xs rounded transition-colors ${projectionPlane === plane ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'}`}
                aria-pressed={projectionPlane === plane}
              >
                {plane.toUpperCase()}
              </button>
            ))}
          </div>
      </div>
      <svg viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`} className="w-full h-full" aria-labelledby="projection-title" role="img">
        <title id="projection-title">2D projection of styles on the {axisH?.name} and {axisV?.name} axes.</title>
        {/* Grid lines */}
        <g stroke="#4a4a4a" strokeWidth="0.5">
          {Array.from({ length: 11 }).map((_, i) => (
            <g key={`grid-${i}`}>
              <line x1={scale(i)} y1={PADDING} x2={scale(i)} y2={CHART_AREA_SIZE} />
              <line x1={PADDING} y1={CHART_AREA_SIZE - (scale(i) - PADDING)} x2={CHART_AREA_SIZE} y2={CHART_AREA_SIZE - (scale(i) - PADDING)} />
            </g>
          ))}
        </g>
        
        {/* Data rectangles */}
        <g>
          {data.map(d => (
            <rect
              key={d.id}
              x={scale(d.hMin)}
              y={CHART_AREA_SIZE - (scale(d.vMax) - PADDING)} // Invert Y axis for SVG
              width={scale(d.hMax) - scale(d.hMin)}
              height={scale(d.vMax) - scale(d.vMin)}
              fill={d.color}
              fillOpacity={d.opacity + 0.1}
              stroke={d.color}
              strokeWidth="1"
            >
             <title>{`${d.name}\n${axisH?.name}: ${d.hMin.toFixed(1)}-${d.hMax.toFixed(1)}\n${axisV?.name}: ${d.vMin.toFixed(1)}-${d.vMax.toFixed(1)}`}</title>
            </rect>
          ))}
        </g>
        
         {/* Axis borders */}
        <rect x={PADDING} y={PADDING} width={CHART_AREA_SIZE-PADDING} height={CHART_AREA_SIZE-PADDING} fill="none" stroke="#9ca3af" strokeWidth="1"/>
        
        {/* Axis Labels */}
        <text
          x={SVG_SIZE / 2}
          y={SVG_SIZE - 5}
          textAnchor="middle"
          fill="#e5e7eb"
          fontSize="10"
        >
          {axisH?.name || 'N/A'}
        </text>
        <text
          x={-(PADDING + (CHART_AREA_SIZE - PADDING) / 2)}
          y={12}
          transform="rotate(-90)"
          textAnchor="middle"
          fill="#e5e7eb"
          fontSize="10"
        >
          {axisV?.name || 'N/A'}
        </text>
      </svg>
    </div>
  );
};

export default Projection2D;
