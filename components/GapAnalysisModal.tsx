
import React, { useState, useEffect } from 'react';
import { Modal } from './Modal.tsx';
import { GoogleGenAI, Type } from "@google/genai";
import { icons } from './icons.tsx';
import type { Style, Axis, Range } from '../types.ts';

interface GapAnalysisModalProps {
    styles: Style[];
    axes: Axis[];
    onAddStyle: (style: Omit<Style, 'id'>) => void;
    onClose: () => void;
    inspectorPoint: [number, number, number] | null;
    axisMapping: { x: string; y: string; z: string };
}

interface SuggestedStyle {
    name: string;
    description: string;
    parameters: Record<string, { min: number; max: number }>;
    reasoning: string; 
}

type AnalysisMode = 'manual' | 'auto';

// Helper to calculate Euclidean distance between a point and a style
const getDistance = (point: Record<string, number>, style: Style, axesToCheck: Axis[]) => {
    let sumSq = 0;
    for (const axis of axesToCheck) {
        const pVal = point[axis.id] || 5;
        const range = style.parameters[axis.id] || { min: 5, max: 5 };
        const sVal = (range.min + range.max) / 2;
        sumSq += Math.pow(pVal - sVal, 2);
    }
    return Math.sqrt(sumSq);
};

export const GapAnalysisModal: React.FC<GapAnalysisModalProps> = ({ styles, axes, onAddStyle, onClose, inspectorPoint, axisMapping }) => {
    const [mode, setMode] = useState<AnalysisMode>('manual');
    const [onlyVisibleAxes, setOnlyVisibleAxes] = useState(true); // For Auto mode
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [suggestions, setSuggestions] = useState<SuggestedStyle[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [statusText, setStatusText] = useState('');

    // Switch to manual mode if a point is selected initially
    useEffect(() => {
        if (inspectorPoint) {
            setMode('manual');
        } else {
            setMode('auto');
        }
    }, []); // Run only on mount

    const getNeighbors = (point: Record<string, number>, axesToCheck: Axis[], count = 3) => {
        const withDist = styles.map(s => ({
            style: s,
            dist: getDistance(point, s, axesToCheck)
        }));
        withDist.sort((a, b) => a.dist - b.dist);
        return withDist.slice(0, count).map(d => d.style);
    };

    const runAnalysis = async () => {
        if (!process.env.API_KEY) {
            setError("API key is not configured.");
            return;
        }
        
        // Validations
        if (mode === 'manual' && !inspectorPoint) {
            setError("Сначала выберите точку на графике (желтый курсор).");
            return;
        }

        setIsAnalyzing(true);
        setError(null);
        setSuggestions([]);
        
        try {
            let targetPoints: Array<{ point: Record<string, number>, isExact: boolean }> = [];
            let axesToUse = axes; // Default to all axes

            // ---------------------------------------------------------
            // MODE 1: TARGETED ANALYSIS (User Selected Point)
            // ---------------------------------------------------------
            if (mode === 'manual' && inspectorPoint) {
                setStatusText('Анализ выбранной точки...');
                // We only definitely know 3 dimensions. 
                // The logic: Find neighbors based on VISIBLE dimensions, then ask AI to infer the rest.
                const visibleAxes = [
                    axes.find(a => a.id === axisMapping.x),
                    axes.find(a => a.id === axisMapping.y),
                    axes.find(a => a.id === axisMapping.z),
                ].filter(Boolean) as Axis[];
                
                axesToUse = visibleAxes;

                const p: Record<string, number> = {};
                if(visibleAxes[0]) p[visibleAxes[0].id] = inspectorPoint[0];
                if(visibleAxes[1]) p[visibleAxes[1].id] = inspectorPoint[1];
                if(visibleAxes[2]) p[visibleAxes[2].id] = inspectorPoint[2];

                targetPoints.push({ point: p, isExact: true });
            } 
            
            // ---------------------------------------------------------
            // MODE 2: AUTO DISCOVERY (Find Random Voids)
            // ---------------------------------------------------------
            else {
                setStatusText('1/3: Поиск пустот...');
                await new Promise(r => setTimeout(r, 50));

                if (onlyVisibleAxes) {
                    const visibleAxes = [
                        axes.find(a => a.id === axisMapping.x),
                        axes.find(a => a.id === axisMapping.y),
                        axes.find(a => a.id === axisMapping.z),
                    ].filter(Boolean) as Axis[];
                    axesToUse = visibleAxes;
                } else {
                    axesToUse = axes;
                }

                // Monte Carlo
                const SAMPLES = 500;
                const candidates: Array<{ point: Record<string, number>, minDistance: number }> = [];

                for (let i = 0; i < SAMPLES; i++) {
                    const point: Record<string, number> = {};
                    axesToUse.forEach(axis => {
                        point[axis.id] = Math.random() * 10;
                    });

                    let minDistance = Infinity;
                    if (styles.length === 0) minDistance = 100;
                    else {
                        for (const style of styles) {
                            const dist = getDistance(point, style, axesToUse);
                            if (dist < minDistance) minDistance = dist;
                        }
                    }
                    candidates.push({ point, minDistance });
                }

                candidates.sort((a, b) => b.minDistance - a.minDistance);
                
                // Pick top 3 distinct
                for (const cand of candidates) {
                    if (targetPoints.length >= 3) break;
                    let isDistinct = true;
                    for (const existing of targetPoints) {
                        let dist = 0;
                        axesToUse.forEach(a => {
                            dist += Math.pow(cand.point[a.id] - existing.point[a.id], 2);
                        });
                        if (Math.sqrt(dist) < 3) { isDistinct = false; break; }
                    }
                    if (isDistinct) targetPoints.push({ point: cand.point, isExact: false });
                }
            }

            if (targetPoints.length === 0) throw new Error("Не удалось определить точки для анализа.");

            // ---------------------------------------------------------
            // AI GENERATION STEP
            // ---------------------------------------------------------
            setStatusText('2/3: Опрос ИИ...');
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            const promises = targetPoints.map(async (target) => {
                const neighbors = getNeighbors(target.point, axesToUse, 3);
                
                const knownCoords = axesToUse.map(a => `${a.name}: ${target.point[a.id].toFixed(1)}`).join('\n');
                
                // List "Unknown" axes if in Manual Mode or Visible Only mode
                const unknownAxes = axes.filter(a => !axesToUse.find(u => u.id === a.id));
                const unknownAxesStr = unknownAxes.map(a => a.name).join(', ');

                const neighborsStr = neighbors.map(n => {
                    // Show relevant params for neighbors
                    const relevantParams = axesToUse.map(a => {
                        const param = n.parameters[a.id];
                        const val = param ? (param.min + param.max) / 2 : 5;
                        return `${a.name}: ${val.toFixed(1)}`;
                    }).join(', ');
                    return `- Name: "${n.name}"\n  Description: ${n.description.substring(0, 100)}...\n  Key Params: [${relevantParams}]`;
                }).join('\n\n');

                let prompt = `
                    TASK: Invent a visual art style that fits a specific location in a semantic space.
                    
                    LOCATION CONSTRAINTS (The style MUST have these approximate values):
                    ${knownCoords}
                    
                    ${unknownAxes.length > 0 ? `
                    MISSING DIMENSIONS:
                    The following dimensions are unknown. You must INFER suitable values for them based on the style you invent:
                    ${unknownAxesStr}
                    ` : ''}

                    CONTEXT (Neighbors currently near this location):
                    ${neighborsStr}
                    
                    INSTRUCTIONS:
                    1. Invent a style name that sounds real (e.g. "Neon-Baroque", "Industrial Zen").
                    2. Provide a visual description.
                    3. Reasoning: Explain WHY this style fits this gap. Contrast it with neighbors.
                    4. Parameters: Return ranges for ALL ${axes.length} axes. 
                       - For "Location Constraints", simply convert the single value to a small range (val +/- 0.5).
                       - For "Missing Dimensions", invent values that fit your style description.
                `;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                description: { type: Type.STRING },
                                reasoning: { type: Type.STRING },
                                parameters: {
                                    type: Type.OBJECT,
                                    properties: axes.reduce((acc, axis) => {
                                        acc[axis.id] = {
                                            type: Type.OBJECT,
                                            properties: {
                                                min: { type: Type.NUMBER },
                                                max: { type: Type.NUMBER }
                                            },
                                            required: ['min', 'max']
                                        };
                                        return acc;
                                    }, {} as any)
                                }
                            },
                            required: ['name', 'description', 'reasoning', 'parameters']
                        }
                    }
                });

                const result = JSON.parse(response.text || "{}");
                
                // Hard enforce constraints for known axes to prevent hallucination drift
                const finalParams: any = result.parameters || {};
                axesToUse.forEach(axis => {
                     const center = target.point[axis.id];
                     finalParams[axis.id] = {
                        min: Math.max(0, parseFloat((center - 0.5).toFixed(1))),
                        max: Math.min(10, parseFloat((center + 0.5).toFixed(1)))
                     };
                });

                return { ...result, parameters: finalParams };
            });

            setStatusText('3/3: Финализация...');
            const results = await Promise.all(promises);
            setSuggestions(results);

        } catch (err) {
            console.error(err);
            setError("Ошибка анализа. Попробуйте еще раз.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleAdd = (suggestion: SuggestedStyle) => {
        const color = '#' + Math.floor(Math.random()*16777215).toString(16);
        onAddStyle({
            name: suggestion.name,
            description: `${suggestion.description}\n\nAI Reasoning: ${suggestion.reasoning}`,
            parameters: suggestion.parameters,
            color: color,
            opacity: 0.4,
            examples: []
        });
        setSuggestions(prev => prev.filter(s => s.name !== suggestion.name));
    };

    const getAxisName = (id: string) => axes.find(a => a.id === id)?.name || id;

    return (
        <Modal title="AI Style Discovery (Умный Поиск)" onClose={onClose}>
            <div className="flex flex-col h-full max-h-[75vh]">
                
                {/* TABS */}
                <div className="flex border-b border-gray-700 mb-4 shrink-0">
                    <button 
                        onClick={() => setMode('manual')}
                        className={`flex-1 py-3 text-sm font-bold transition-colors ${mode === 'manual' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400 hover:text-gray-200'}`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <icons.Crosshairs className="w-4 h-4" />
                            Целевой Поиск (Точка)
                        </div>
                    </button>
                    <button 
                        onClick={() => setMode('auto')}
                        className={`flex-1 py-3 text-sm font-bold transition-colors ${mode === 'auto' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:text-gray-200'}`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <icons.Sparkles className="w-4 h-4" />
                            Авто-поиск Пустот
                        </div>
                    </button>
                </div>

                {/* CONTROLS AREA */}
                <div className="bg-gray-900/50 p-4 rounded-lg mb-6 shrink-0">
                    {mode === 'manual' ? (
                        <div className="space-y-3">
                            <p className="text-sm text-gray-300">
                                Анализ конкретной точки пространства. ИИ придумает стиль, который идеально вписывается в указанные координаты.
                            </p>
                            <div className="flex items-center justify-between bg-gray-800 p-3 rounded border border-gray-700">
                                <span className="text-gray-400 text-sm font-bold">Выбранная точка:</span>
                                {inspectorPoint ? (
                                    <div className="flex gap-4 text-sm font-mono text-blue-300">
                                        <span>X ({getAxisName(axisMapping.x)}): {inspectorPoint[0].toFixed(1)}</span>
                                        <span>Y ({getAxisName(axisMapping.y)}): {inspectorPoint[1].toFixed(1)}</span>
                                        <span>Z ({getAxisName(axisMapping.z)}): {inspectorPoint[2].toFixed(1)}</span>
                                    </div>
                                ) : (
                                    <span className="text-yellow-500 text-sm flex items-center gap-2">
                                        <icons.Crosshairs className="w-4 h-4"/> Не выбрана (Кликните в сцене)
                                    </span>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <p className="text-sm text-gray-300">
                                Автоматический поиск "пустых" зон, где нет стилей.
                            </p>
                            <div className="flex items-center gap-3">
                                <button 
                                    onClick={() => setOnlyVisibleAxes(true)}
                                    className={`px-3 py-1.5 rounded text-xs font-bold border ${onlyVisibleAxes ? 'bg-purple-600 border-purple-500 text-white' : 'bg-gray-800 border-gray-600 text-gray-400'}`}
                                >
                                    Только видимые оси (3D)
                                </button>
                                <button 
                                    onClick={() => setOnlyVisibleAxes(false)}
                                    className={`px-3 py-1.5 rounded text-xs font-bold border ${!onlyVisibleAxes ? 'bg-purple-600 border-purple-500 text-white' : 'bg-gray-800 border-gray-600 text-gray-400'}`}
                                >
                                    Все оси ({axes.length}D)
                                </button>
                            </div>
                            <p className="text-xs text-gray-500 italic">
                                {onlyVisibleAxes 
                                    ? "Ищет визуальные пробелы на текущем графике." 
                                    : "Ищет математические пробелы во всех измерениях (могут не быть видны в 3D)."}
                            </p>
                        </div>
                    )}

                    {!isAnalyzing && suggestions.length === 0 && (
                         <button 
                            onClick={runAnalysis}
                            disabled={mode === 'manual' && !inspectorPoint}
                            className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-gray-700 disabled:to-gray-700 disabled:text-gray-500 text-white font-bold py-3 px-4 rounded-md shadow-lg transition-all flex justify-center items-center gap-2"
                        >
                            {mode === 'manual' ? <icons.LightBulb className="w-5 h-5"/> : <icons.Sparkles className="w-5 h-5"/>}
                            {mode === 'manual' ? "Сгенерировать стиль для этой точки" : "Найти недостающие стили"}
                        </button>
                    )}
                </div>

                {/* LOADING STATE */}
                {isAnalyzing && (
                    <div className="flex flex-col items-center justify-center py-10 space-y-4 shrink-0">
                        <icons.Spinner className="w-10 h-10 text-blue-400 animate-spin"/>
                        <p className="text-blue-200 animate-pulse">{statusText}</p>
                    </div>
                )}

                {/* ERROR STATE */}
                {error && (
                    <div className="bg-red-900/30 border border-red-600/50 text-red-200 p-3 rounded text-sm mb-4 shrink-0">
                        {error}
                    </div>
                )}

                {/* RESULTS LIST */}
                <div className="flex-grow overflow-y-auto space-y-4 pr-1">
                    {suggestions.map((suggestion, idx) => (
                        <div key={idx} className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-blue-500/50 transition-all">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-white text-lg">{suggestion.name}</h3>
                                <button onClick={() => handleAdd(suggestion)} className="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5">
                                    <icons.Import className="w-3 h-3"/> Добавить
                                </button>
                            </div>
                            <p className="text-gray-300 text-sm mb-3">{suggestion.description}</p>
                            <div className="bg-black/20 p-2 rounded border border-white/5 mb-3">
                                <p className="text-gray-400 text-xs italic">AI: "{suggestion.reasoning}"</p>
                            </div>
                            
                            {/* Mini Param Viz */}
                            <div className="grid grid-cols-2 gap-2">
                                {Object.entries(suggestion.parameters).slice(0, 6).map(([axisId, range]: [string, any]) => {
                                    const axisName = getAxisName(axisId);
                                    const val = (range.min + range.max) / 2;
                                    return (
                                        <div key={axisId} className="flex items-center gap-2 text-[10px]">
                                            <span className="text-gray-500 w-16 truncate text-right">{axisName}</span>
                                            <div className="flex-grow h-1 bg-gray-700 rounded-full">
                                                <div className="h-full bg-blue-500 rounded-full" style={{width: `${val*10}%`}}></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Modal>
    );
};
