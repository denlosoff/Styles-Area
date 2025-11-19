
import React from 'react';
import { DualRangeSlider } from './DualRangeSlider.tsx';

interface VisualizationControlsProps {
    opacity: number;
    onOpacityChange: (opacity: number) => void;
    size: number;
    onSizeChange: (size: number) => void;
    labelsVisible: boolean;
    onLabelsVisibleChange: (visible: boolean) => void;
    maxDensity: number;
    densityRange: { min: number; max: number };
    onDensityRangeChange: (range: { min: number; max: number }) => void;
    highlightDensity: boolean;
    onHighlightDensityChange: (highlight: boolean) => void;
    showZeroDensityZones: boolean;
    onShowZeroDensityZonesChange: (show: boolean) => void;
}

const VisualizationControls: React.FC<VisualizationControlsProps> = ({
    opacity, onOpacityChange,
    size, onSizeChange,
    labelsVisible, onLabelsVisibleChange,
    maxDensity, densityRange, onDensityRangeChange,
    highlightDensity, onHighlightDensityChange,
    showZeroDensityZones, onShowZeroDensityZonesChange
}) => {
    return (
        <div className="absolute top-4 right-4 z-50 p-3 bg-gray-800/80 backdrop-blur-sm border border-gray-600 rounded-lg shadow-xl text-white w-64">
            <div className="space-y-3">
                {/* Opacity Control */}
                <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Прозрачность: {Math.round(opacity * 100)}%</label>
                    <input
                        type="range"
                        min="0" max="1" step="0.01"
                        value={opacity}
                        onChange={e => onOpacityChange(parseFloat(e.target.value))}
                        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                        aria-label="Global Opacity"
                    />
                </div>

                {/* Size Control */}
                <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Размер: {size.toFixed(2)}x</label>
                    <input
                        type="range"
                        min="0.1" max="3" step="0.05"
                        value={size}
                        onChange={e => onSizeChange(parseFloat(e.target.value))}
                        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                        aria-label="Global Size"
                    />
                </div>
                
                {/* Labels Toggle */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-700/50">
                     <label htmlFor="labels-toggle" className="text-xs font-medium text-gray-300">
                        Показать подписи осей
                     </label>
                     <button
                        id="labels-toggle"
                        onClick={() => onLabelsVisibleChange(!labelsVisible)}
                        className={`relative inline-flex items-center h-5 rounded-full w-9 transition-colors ${labelsVisible ? 'bg-blue-600' : 'bg-gray-600'}`}
                        role="switch"
                        aria-checked={labelsVisible}
                    >
                        <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${labelsVisible ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                </div>

                {/* Density Filter */}
                <div className="pt-2 border-t border-gray-700/50 space-y-2">
                    <div>
                        <div className="flex justify-between items-baseline mb-1">
                             <label className="block text-xs font-medium text-gray-300">Фильтр по плотности</label>
                             <span className="text-xs font-mono text-gray-400">{densityRange.min} - {densityRange.max}</span>
                        </div>
                         <DualRangeSlider
                            min={0}
                            max={maxDensity}
                            step={1}
                            value={densityRange}
                            onChange={onDensityRangeChange}
                        />
                    </div>
                    <div className="flex items-center justify-between">
                         <label htmlFor="density-highlight-toggle" className="text-xs font-medium text-gray-300">
                            Подсветить диапазон
                         </label>
                         <button
                            id="density-highlight-toggle"
                            onClick={() => onHighlightDensityChange(!highlightDensity)}
                            className={`relative inline-flex items-center h-5 rounded-full w-9 transition-colors ${highlightDensity ? 'bg-blue-600' : 'bg-gray-600'}`}
                            role="switch"
                            aria-checked={highlightDensity}
                        >
                            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${highlightDensity ? 'translate-x-5' : 'translate-x-0'}`} />
                        </button>
                    </div>
                    <div className="flex items-center justify-between">
                         <label htmlFor="zero-density-toggle" className="text-xs font-medium text-gray-300">
                            Показать пустые зоны
                         </label>
                         <button
                            id="zero-density-toggle"
                            onClick={() => onShowZeroDensityZonesChange(!showZeroDensityZones)}
                            className={`relative inline-flex items-center h-5 rounded-full w-9 transition-colors ${showZeroDensityZones ? 'bg-blue-600' : 'bg-gray-600'}`}
                            role="switch"
                            aria-checked={showZeroDensityZones}
                        >
                            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${showZeroDensityZones ? 'translate-x-5' : 'translate-x-0'}`} />
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default VisualizationControls;
