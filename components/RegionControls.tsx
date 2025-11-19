
import React, { useState, useMemo } from 'react';
import type { Style, Axis } from '../types.ts';
import { StyleEditorModal } from './StyleEditorModal.tsx';
import { AxisEditorModal } from './AxisEditorModal.tsx';
import { icons } from './icons.tsx';

interface RegionControlsProps {
  styles: Style[];
  axes: Axis[];
  axisMapping: { x: string; y: string; z: string };
  onAddStyle: (style: Omit<Style, 'id'>) => void;
  onUpdateStyle: (id: string, updatedStyle: Style) => void;
  onRemoveStyle: (id: string) => void;
  // FIX: Update onAddAxis to accept optional ranges from AI analysis.
  onAddAxis: (axis: Omit<Axis, 'id'>, ranges?: Record<string, { min: number; max: number }>) => void;
  // FIX: Update onUpdateAxis to accept optional ranges from AI analysis.
  onUpdateAxis: (id: string, updatedAxis: Axis, ranges?: Record<string, { min: number; max: number }>) => void;
  onRemoveAxis: (id: string) => void;
  onAxisMappingChange: (mapping: { x: string; y: string; z: string }) => void;
}

const RegionControls: React.FC<RegionControlsProps> = (props) => {
  const [editingStyle, setEditingStyle] = useState<Style | null>(null);
  const [isCreatingStyle, setIsCreatingStyle] = useState(false);
  const [editingAxis, setEditingAxis] = useState<Axis | null>(null);
  const [isCreatingAxis, setIsCreatingAxis] = useState(false);
  
  const [styleSearch, setStyleSearch] = useState('');
  const [axisSearch, setAxisSearch] = useState('');
  
  const [axesCollapsed, setAxesCollapsed] = useState(false);
  const [stylesCollapsed, setStylesCollapsed] = useState(false);

  const filteredStyles = useMemo(() => 
    props.styles.filter(s => s.name.toLowerCase().includes(styleSearch.toLowerCase())),
    [props.styles, styleSearch]
  );
  
  const filteredAxes = useMemo(() =>
    props.axes.filter(a => a.name.toLowerCase().includes(axisSearch.toLowerCase())),
    [props.axes, axisSearch]
  );
  
  const handleOpenNewStyle = () => {
    setIsCreatingStyle(true);
  };
  
  const handleOpenNewAxis = () => {
    setIsCreatingAxis(true);
  };
  
  const handleSaveStyle = (style: Style) => {
    if (isCreatingStyle) {
        props.onAddStyle(style);
    } else {
        props.onUpdateStyle(style.id, style);
    }
    setEditingStyle(null);
    setIsCreatingStyle(false);
  };

  // FIX: Update handleSaveAxis to pass ranges from the modal to the parent component.
  const handleSaveAxis = (axis: Axis, ranges?: Record<string, { min: number; max: number }>) => {
      if(isCreatingAxis) {
          props.onAddAxis(axis, ranges);
      } else {
          props.onUpdateAxis(axis.id, axis, ranges);
      }
      setEditingAxis(null);
      setIsCreatingAxis(false);
  };

  const AxisSelector: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; }> = ({ label, value, onChange }) => (
      <div>
          <label className="block text-sm font-medium text-gray-400">{label}</label>
          <select value={value} onChange={onChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-gray-600 border-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
              {props.axes.map(axis => <option key={axis.id} value={axis.id}>{axis.name}</option>)}
          </select>
      </div>
  );

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Style Space</h1>
        <p className="text-gray-400">Управляйте осями и стилями вашего творческого пространства.</p>
      </div>

      {/* AXIS MANAGER */}
      <div className="p-4 bg-gray-900/50 rounded-lg">
        <div className="flex justify-between items-center cursor-pointer" onClick={() => setAxesCollapsed(!axesCollapsed)}>
          <h2 className="text-lg font-semibold">Менеджер Осей</h2>
          {axesCollapsed ? <icons.ChevronDown className="w-5 h-5"/> : <icons.ChevronUp className="w-5 h-5"/>}
        </div>
        {!axesCollapsed && (
            <div className="mt-4 space-y-3">
                <input type="text" placeholder="Поиск осей..." value={axisSearch} onChange={e => setAxisSearch(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white" />
                <div className="max-h-40 overflow-y-auto space-y-2 pr-2">
                    {filteredAxes.map(axis => (
                        <div key={axis.id} onDoubleClick={() => setEditingAxis(axis)} className="flex justify-between items-center p-2 bg-gray-700 rounded-md cursor-pointer">
                            <div>
                                <p className="font-bold">{axis.name}</p>
                                <p className="text-xs text-gray-400">{axis.description}</p>
                            </div>
                            <div className="flex items-center">
                                <button onClick={() => setEditingAxis(axis)} className="p-1 text-gray-400 hover:text-blue-400"><icons.Edit className="w-4 h-4"/></button>
                                <button onClick={() => props.onRemoveAxis(axis.id)} className="p-1 text-gray-400 hover:text-red-500"><icons.Trash className="w-4 h-4"/></button>
                            </div>
                        </div>
                    ))}
                </div>
                <button onClick={handleOpenNewAxis} className="w-full text-sm bg-blue-600/50 hover:bg-blue-600/80 text-white font-bold py-2 px-4 rounded-md">Добавить Ось</button>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-700">
                    <AxisSelector label="Ось X" value={props.axisMapping.x} onChange={e => props.onAxisMappingChange({...props.axisMapping, x: e.target.value})} />
                    <AxisSelector label="Ось Y" value={props.axisMapping.y} onChange={e => props.onAxisMappingChange({...props.axisMapping, y: e.target.value})} />
                    <AxisSelector label="Ось Z" value={props.axisMapping.z} onChange={e => props.onAxisMappingChange({...props.axisMapping, z: e.target.value})} />
                </div>
            </div>
        )}
      </div>

      {/* STYLE MANAGER */}
       <div className="p-4 bg-gray-900/50 rounded-lg flex-grow flex flex-col">
        <div className="flex justify-between items-center cursor-pointer" onClick={() => setStylesCollapsed(!stylesCollapsed)}>
          <h2 className="text-lg font-semibold">Менеджер Стилей</h2>
          {stylesCollapsed ? <icons.ChevronDown className="w-5 h-5"/> : <icons.ChevronUp className="w-5 h-5"/>}
        </div>
        {!stylesCollapsed && (
            <div className="mt-4 space-y-3 flex-grow flex flex-col">
                <input type="text" placeholder="Поиск стилей..." value={styleSearch} onChange={e => setStyleSearch(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white" />
                <div className="flex-grow overflow-y-auto space-y-2 pr-2">
                    {filteredStyles.map(style => (
                        <div key={style.id} onDoubleClick={() => setEditingStyle(style)} className="flex justify-between items-center p-2 bg-gray-700 rounded-md cursor-pointer">
                            <div className="flex items-center gap-3">
                                <span className="w-4 h-4 rounded-full flex-shrink-0" style={{backgroundColor: style.color, opacity: style.opacity * 2}}></span>
                                <div>
                                    <p className="font-bold">{style.name}</p>
                                    <p className="text-xs text-gray-400">{style.description}</p>
                                </div>
                            </div>
                            <div className="flex items-center">
                                <button onClick={() => setEditingStyle(style)} className="p-1 text-gray-400 hover:text-blue-400"><icons.Edit className="w-4 h-4"/></button>
                                <button onClick={() => props.onRemoveStyle(style.id)} className="p-1 text-gray-400 hover:text-red-500"><icons.Trash className="w-4 h-4"/></button>
                            </div>
                        </div>
                    ))}
                </div>
                <button onClick={handleOpenNewStyle} className="w-full mt-2 text-sm bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md">Добавить Стиль</button>
            </div>
        )}
      </div>

      {(editingStyle || isCreatingStyle) && (
        <StyleEditorModal 
            style={editingStyle} 
            axes={props.axes}
            onSave={handleSaveStyle} 
            onClose={() => { setEditingStyle(null); setIsCreatingStyle(false); }} 
        />
      )}
      {(editingAxis || isCreatingAxis) && (
        <AxisEditorModal 
            axis={editingAxis}
            // FIX: Add missing 'styles' prop required by AxisEditorModal for AI analysis.
            styles={props.styles}
            onSave={handleSaveAxis}
            onClose={() => { setEditingAxis(null); setIsCreatingAxis(false); }}
        />
      )}
    </div>
  );
};

export default RegionControls;
