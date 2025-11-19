
import React, { useState, useRef } from 'react';
import { Modal } from './Modal.tsx';
import { GoogleGenAI, Type } from "@google/genai";
import { icons } from './icons.tsx';
import { DualRangeSlider } from './DualRangeSlider.tsx';
import type { Style, Axis, Example } from '../types.ts';

interface ImageAnalysisModalProps {
    styles: Style[];
    axes: Axis[];
    onAddStyle: (style: Omit<Style, 'id'> & { id?: string }) => void;
    onClose: () => void;
    onSelectStyle: (id: string) => void;
}

interface AnalysisResult {
    suggestedName: string;
    description: string;
    parameters: Record<string, { min: number; max: number }>;
}

interface MatchResult {
    style: Style;
    distance: number;
    similarity: number; // 0 to 100%
}

// Compression Helper
const compressImage = (base64: string, maxWidth = 1024, quality = 0.7): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64;
        img.onload = () => {
            const scale = maxWidth / Math.max(img.width, maxWidth);
            const width = img.width * scale;
            const height = img.height * scale;

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) { resolve(base64); return; }
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => resolve(base64);
    });
};

export const ImageAnalysisModal: React.FC<ImageAnalysisModalProps> = ({ styles, axes, onAddStyle, onClose, onSelectStyle }) => {
    const [images, setImages] = useState<string[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [matches, setMatches] = useState<MatchResult[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            const promises: Promise<string>[] = [];
            for (let i = 0; i < files.length; i++) {
                promises.push(new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = async (event) => {
                        const raw = event.target?.result as string;
                        const compressed = await compressImage(raw);
                        resolve(compressed);
                    };
                    reader.readAsDataURL(files[i]);
                }));
            }
            Promise.all(promises).then(results => {
                setImages(prev => [...prev, ...results]);
                setAnalysisResult(null);
                setMatches([]);
            });
        }
        // Reset input so same file can be selected again if needed
        if (e.target) e.target.value = '';
    };
    
    const handleRemoveImage = (index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index));
        setAnalysisResult(null);
        setMatches([]);
    };

    const calculateDistance = (paramsA: Record<string, { min: number; max: number }>, styleB: Style) => {
        let sumSq = 0;
        let count = 0;
        axes.forEach(axis => {
            const rangeA = paramsA[axis.id];
            const rangeB = styleB.parameters[axis.id] || { min: 5, max: 5 };
            
            if (rangeA) {
                const valA = (rangeA.min + rangeA.max) / 2;
                const valB = (rangeB.min + rangeB.max) / 2;
                sumSq += Math.pow(valA - valB, 2);
                count++;
            }
        });
        return count > 0 ? Math.sqrt(sumSq) : Infinity;
    };

    const updateMatches = (currentParams: Record<string, { min: number; max: number }>) => {
        const calculatedMatches = styles.map(style => {
            const dist = calculateDistance(currentParams, style);
            // Max possible distance in N dimensions (approx) is sqrt(N * 100). 
            // Normalize similarity loosely.
            const maxDist = Math.sqrt(axes.length * 100);
            const similarity = Math.max(0, 100 - (dist / maxDist) * 100);
            return { style, distance: dist, similarity };
        });

        calculatedMatches.sort((a, b) => a.distance - b.distance);
        setMatches(calculatedMatches.slice(0, 5)); // Top 5
    };

    const runAnalysis = async () => {
        if (images.length === 0 || !process.env.API_KEY) return;

        setIsAnalyzing(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const axesPrompt = axes.map(a => `- ${a.name} (ID: ${a.id}): ${a.description}`).join('\n');
            
            const prompt = `
                Analyze the attached image(s) and define a visual style based on them.
                
                1. Suggest a creative Name and a short visual Description for this style.
                2. Rate the style on the following axes (scale 0.0 to 10.0).
                   - CRITICAL: If MULTIPLE images are provided, 'min' and 'max' MUST represent the SPREAD/RANGE of variation found across the set. 
                     (e.g., if one image is dark and another is bright, the 'Lighting' axis range should be wide, like min: 2, max: 9).
                   - If a SINGLE image is provided, 'min' and 'max' should be very close (representing a specific point, e.g., min: 5.2, max: 5.4).

                Axes to analyze:
                ${axesPrompt}
            `;

            const parts: any[] = [];
            
            // Add images
            images.forEach(img => {
                const base64Data = img.split(',')[1];
                const mimeType = img.split(';')[0].split(':')[1];
                parts.push({ inlineData: { mimeType, data: base64Data } });
            });
            
            // Add prompt
            parts.push({ text: prompt });

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { parts },
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            suggestedName: { type: Type.STRING },
                            description: { type: Type.STRING },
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
                                }, {} as any),
                                required: axes.map(a => a.id)
                            }
                        },
                        required: ['suggestedName', 'description', 'parameters']
                    }
                }
            });

            const result = JSON.parse(response.text || "{}") as AnalysisResult;
            setAnalysisResult(result);
            updateMatches(result.parameters);

        } catch (error) {
            console.error("Analysis failed", error);
            alert("Analysis failed. See console.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleCreateStyle = () => {
        if (!analysisResult || images.length === 0) return;

        const newParams: Record<string, {min: number, max: number}> = {};
        
        // Copy params from analysis (already ranges)
        Object.entries(analysisResult.parameters).forEach(([key, range]) => {
            newParams[key] = {
                min: Math.max(0, Math.min(10, range.min)),
                max: Math.max(0, Math.min(10, range.max))
            };
        });

        // Fill missing axes with default
        axes.forEach(axis => {
            if (!newParams[axis.id]) {
                newParams[axis.id] = { min: 4, max: 6 };
            }
        });

        const newExamples: Example[] = images.map(img => ({
            id: crypto.randomUUID(),
            type: 'file',
            value: img
        }));
        
        const newId = crypto.randomUUID();

        onAddStyle({
            id: newId,
            name: analysisResult.suggestedName,
            description: analysisResult.description,
            parameters: newParams,
            color: '#' + Math.floor(Math.random()*16777215).toString(16),
            opacity: 0.4,
            examples: newExamples
        });
        onSelectStyle(newId);
        onClose();
    };

    const handleParameterChange = (axisId: string, value: { min: number; max: number }) => {
        if (!analysisResult) return;
        const newParams = {
            ...analysisResult.parameters,
            [axisId]: value
        };
        setAnalysisResult({ ...analysisResult, parameters: newParams });
        updateMatches(newParams);
    };

    return (
        <Modal title="Подобрать стиль по фото (Vision AI)" onClose={onClose}>
            <div className="flex flex-col h-full max-h-[80vh] space-y-6">
                
                {/* Upload Section */}
                <div className="shrink-0 space-y-4">
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        accept="image/*" 
                        multiple
                        className="hidden" 
                    />
                    
                    {images.length === 0 ? (
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-gray-600 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-gray-800/50 transition-all"
                        >
                            <icons.Upload className="w-12 h-12 text-gray-400 mb-2" />
                            <p className="text-gray-300 font-medium">Нажмите, чтобы загрузить изображения</p>
                            <p className="text-gray-500 text-sm">Можно выбрать несколько файлов</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
                                {images.map((img, idx) => (
                                    <div key={idx} className="relative flex-shrink-0 group w-24 h-24">
                                        <img src={img} alt={`Upload ${idx}`} className="w-full h-full object-cover rounded-md border border-gray-700" />
                                        <button 
                                            onClick={() => handleRemoveImage(idx)}
                                            className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <icons.X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="flex-shrink-0 w-24 h-24 border-2 border-dashed border-gray-600 rounded-md flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-gray-800/50"
                                >
                                    <icons.Upload className="w-6 h-6 text-gray-400" />
                                    <span className="text-[10px] text-gray-400 mt-1">Добавить</span>
                                </div>
                            </div>
                            
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-400">Загружено: {images.length}</span>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => { setImages([]); setAnalysisResult(null); }}
                                        className="text-sm text-gray-400 hover:text-white underline"
                                    >
                                        Очистить все
                                    </button>
                                    <button 
                                        onClick={runAnalysis} 
                                        disabled={isAnalyzing}
                                        className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 text-white font-bold py-2 px-6 rounded-md flex items-center gap-2 shadow-lg"
                                    >
                                        {isAnalyzing ? <icons.Spinner className="w-4 h-4 animate-spin"/> : <icons.Sparkles className="w-4 h-4"/>}
                                        {isAnalyzing ? "Анализ..." : "Анализировать"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Results Section */}
                {analysisResult && (
                    <div className="flex-grow overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6 pr-2">
                        
                        {/* Analysis Data */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <icons.Eye className="w-5 h-5 text-blue-400"/>
                                Результат анализа
                            </h3>
                            <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                                <div className="mb-4">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Название (можно редактировать)</label>
                                    <input 
                                        type="text"
                                        value={analysisResult.suggestedName}
                                        onChange={(e) => setAnalysisResult({...analysisResult, suggestedName: e.target.value})}
                                        className="text-xl font-bold text-blue-300 bg-transparent border-b border-gray-600 border-dashed w-full focus:outline-none focus:border-blue-500 pb-1"
                                    />
                                </div>
                                
                                <div className="mb-4">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Описание (можно редактировать)</label>
                                    <textarea
                                        value={analysisResult.description}
                                        onChange={(e) => setAnalysisResult({...analysisResult, description: e.target.value})}
                                        className="text-sm text-gray-400 leading-relaxed bg-transparent border border-gray-700 w-full rounded p-2 focus:outline-none focus:border-blue-500 resize-none h-20"
                                    />
                                </div>
                                
                                <div className="space-y-3">
                                    {Object.entries(analysisResult.parameters).map(([axisId, range]) => {
                                        const axisName = axes.find(a => a.id === axisId)?.name || axisId;
                                        
                                        return (
                                            <div key={axisId} className="space-y-1">
                                                <div className="flex justify-between text-xs text-gray-400">
                                                    <span>{axisName}</span>
                                                    <span className="font-mono text-white">{range.min.toFixed(1)} - {range.max.toFixed(1)}</span>
                                                </div>
                                                <DualRangeSlider
                                                    min={0}
                                                    max={10}
                                                    step={0.1}
                                                    value={range}
                                                    onChange={(newRange) => handleParameterChange(axisId, newRange)}
                                                />
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                            
                            <button 
                                onClick={handleCreateStyle}
                                className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-md shadow-lg flex items-center justify-center gap-2 transition-colors"
                            >
                                <icons.Import className="w-5 h-5" />
                                Создать стиль ({analysisResult.suggestedName})
                            </button>
                        </div>

                        {/* Matches */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <icons.Crosshairs className="w-5 h-5 text-purple-400"/>
                                Ближайшие аналоги
                            </h3>
                            <p className="text-xs text-gray-500 -mt-2">Пересчитываются при изменении параметров</p>
                            <div className="space-y-2">
                                {matches.map(({style, distance, similarity}) => {
                                    const isExact = distance < 2.0; // Heuristic threshold
                                    return (
                                        <div 
                                            key={style.id} 
                                            onClick={() => { onSelectStyle(style.id); onClose(); }}
                                            className={`p-3 rounded-lg border transition-all cursor-pointer group relative overflow-hidden ${isExact ? 'bg-green-900/20 border-green-500/50' : 'bg-gray-800 border-gray-700 hover:border-blue-500'}`}
                                        >
                                            <div className="flex justify-between items-center relative z-10">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-md shadow-sm flex-shrink-0" style={{backgroundColor: style.color}}></div>
                                                    <div>
                                                        <p className="font-bold text-sm group-hover:text-blue-300 transition-colors">{style.name}</p>
                                                        {isExact && <p className="text-[10px] text-green-400 font-bold">Высокое совпадение</p>}
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className={`text-sm font-bold px-2 py-1 rounded ${isExact ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300'}`}>
                                                        {Math.round(similarity)}%
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-400 mt-2 line-clamp-2 relative z-10">{style.description}</p>
                                            
                                            {/* Similarity Bar Background */}
                                            <div 
                                                className="absolute bottom-0 left-0 h-0.5 bg-blue-500/50 transition-all group-hover:h-1" 
                                                style={{width: `${similarity}%`}}
                                            />
                                        </div>
                                    );
                                })}
                                {matches.length === 0 && <p className="text-gray-500 italic">Нет похожих стилей.</p>}
                            </div>
                        </div>

                    </div>
                )}
            </div>
        </Modal>
    );
};
