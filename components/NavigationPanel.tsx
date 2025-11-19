
import React, { useRef } from 'react';
import { icons } from './icons.tsx';
import PointInspector from './PointInspector.tsx';
import type { Style, Axis, StyleProjection } from '../types.ts';

type ViewMode = '3d' | '2d' | 'umap';

interface NavigationPanelProps {
  onExport: () => void;
  onImport: (file: File) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  axes: Axis[];
  axisMapping: { x: string; y: string; z: string };
  onAxisMappingChange: (axisToChange: 'x' | 'y' | 'z', newAxisId: string) => void;
  styles: Style[];
  projection: StyleProjection[] | null;
  inspectorPoint: [number, number, number] | null;
  onSetInspectorPoint: (point: [number, number, number] | null) => void;
  onSelectStyle: (id: string) => void;
  isPickerActive?: boolean;
  onTogglePicker?: () => void;
  onOpenGapAnalysis: () => void;
  onOpenImageAnalysis: () => void;
}

const NavigationPanel: React.FC<NavigationPanelProps> = ({
  onExport,
  onImport,
  viewMode,
  onViewModeChange,
  axes,
  axisMapping,
  onAxisMappingChange,
  styles,
  projection,
  inspectorPoint,
  onSetInspectorPoint,
  onSelectStyle,
  isPickerActive,
  onTogglePicker,
  onOpenGapAnalysis,
  onOpenImageAnalysis
}) => {
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
          onImport(file);
      }
      if (event.target) {
        event.target.value = '';
      }
  };

  const AxisSelector: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; }> = ({ label, value, onChange }) => (
      <div>
          <label className="block text-sm font-medium text-gray-400">{label}</label>
          <select value={value} onChange={onChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-gray-700 border-gray-600 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
              {axes.map(axis => <option key={axis.id} value={axis.id}>{axis.name}</option>)}
          </select>
      </div>
  );

  return (
    <div className="w-64 flex-shrink-0 bg-gray-800 flex flex-col shadow-2xl p-4 space-y-6 overflow-y-auto">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Style Space</h1>
        <p className="text-gray-400 text-sm">Визуализатор стилистических пространств.</p>
      </div>
      
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-300">Управление</h2>
        <div className="flex flex-col gap-3">
          <div className="flex w-full p-1 bg-gray-900 rounded-lg">
            {(['3d', '2d', 'umap'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => onViewModeChange(mode)}
                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${
                  viewMode === mode
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                {mode === '3d' ? '3D Кубы' : mode === '2d' ? '2D Срез' : 'UMAP Карта'}
              </button>
            ))}
          </div>

          <button onClick={onOpenImageAnalysis} className="w-full text-sm bg-emerald-600/80 hover:bg-emerald-600 text-white font-bold py-2 px-4 rounded-md flex items-center justify-center gap-2 transition-colors shadow-lg border border-emerald-500/50">
              <icons.Eye className="w-5 h-5" />
              <span>Подобрать по фото</span>
          </button>

          <button onClick={onOpenGapAnalysis} className="w-full text-sm bg-purple-600/80 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded-md flex items-center justify-center gap-2 transition-colors shadow-lg border border-purple-500/50">
              <icons.LightBulb className="w-5 h-5" />
              <span>Анализ Пустот (AI)</span>
          </button>

          <div className="flex gap-2">
             <button onClick={onExport} className="flex-1 text-sm bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-2 rounded-md flex items-center justify-center gap-2 transition-colors">
                  <icons.Export className="w-4 h-4" />
                  <span>Экспорт</span>
              </button>
              <button onClick={handleImportClick} className="flex-1 text-sm bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-2 rounded-md flex items-center justify-center gap-2 transition-colors">
                  <icons.Import className="w-4 h-4" />
                  <span>Импорт</span>
              </button>
          </div>
          
          <input
              type="file"
              ref={importInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="application/json"
          />
        </div>
      </div>

       {viewMode !== 'umap' && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-300">Отображение осей</h2>
          <div className="space-y-3">
              <AxisSelector label="Ось X" value={axisMapping.x} onChange={e => onAxisMappingChange('x', e.target.value)} />
              <AxisSelector label="Ось Y" value={axisMapping.y} onChange={e => onAxisMappingChange('y', e.target.value)} />
              <AxisSelector label="Ось Z" value={axisMapping.z} onChange={e => onAxisMappingChange('z', e.target.value)} />
          </div>
        </div>
       )}

      {viewMode === 'umap' && (
        <div className="space-y-2 p-3 bg-gray-900/50 rounded-lg text-xs text-gray-400">
          <h2 className="text-base font-semibold text-gray-300 mb-2">Карта UMAP</h2>
          <p>3D-проекция на основе сэмплирования Монте-Карло. Каждая галактика точек представляет вариативность стиля.</p>
        </div>
      )}

      <PointInspector
          styles={styles}
          axisMapping={axisMapping}
          projection={projection}
          viewMode={viewMode}
          inspectorPoint={inspectorPoint}
          onSetInspectorPoint={onSetInspectorPoint}
          onSelectStyle={onSelectStyle}
          isPickerActive={isPickerActive}
          onTogglePicker={onTogglePicker}
      />

    </div>
  );
};

export default NavigationPanel;
