
import React, { useState, useEffect, useRef } from 'react';
import type { Style, Axis, Example } from '../types.ts';
import { Modal } from './Modal.tsx';
import { icons } from './icons.tsx';
import { GoogleGenAI, Type, Modality } from "@google/genai";

interface StyleEditorModalProps {
    style: Style | null;
    axes: Axis[];
    onSave: (style: Style) => void;
    onClose: () => void;
}

const newStyleTemplate = (axes: Axis[]): Omit<Style, 'id'> => {
    const defaultParams = axes.reduce((acc, axis) => {
        acc[axis.id] = { min: 2, max: 8 };
        return acc;
    }, {} as Record<string, { min: number, max: number }>);

    return {
        name: '',
        description: '',
        color: '#ffffff',
        opacity: 0.4,
        parameters: defaultParams,
        examples: [],
    };
};

// Compression Helper
const compressImage = (base64: string, maxWidth = 1024, quality = 0.7): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64;
        img.onload = () => {
            // Calculate new dimensions
            const scale = maxWidth / Math.max(img.width, maxWidth); // Scale down if larger, else 1
            const width = img.width * scale;
            const height = img.height * scale;

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                 // Fallback to original if canvas fails
                 resolve(base64); 
                 return;
            }
            ctx.drawImage(img, 0, 0, width, height);
            // Convert to JPEG (usually smaller than PNG for photos)
            resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => {
            // Fallback to original on error
            resolve(base64);
        };
    });
};

function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
            const rawBase64 = reader.result as string;
            const compressed = await compressImage(rawBase64);
            resolve(compressed);
        };
        reader.onerror = error => reject(error);
    });
}

async function fetchImageAsBase64(url: string): Promise<string | null> {
    // List of strategies: Direct, then Proxies
    const strategies = [
        (u: string) => u, // Try direct first (works if CORS is allowed)
        (u: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
        (u: string) => `https://corsproxy.io/?${encodeURIComponent(u)}`
    ];

    for (const strategy of strategies) {
        try {
            const fetchUrl = strategy(url);
            const response = await fetch(fetchUrl);
            if (!response.ok) continue;
            
            const blob = await response.blob();
            // Basic check to ensure we got an image and not an HTML error page
            if (blob.type.includes('text') || blob.type.includes('html')) continue;

            return await new Promise((resolve) => {
                const reader = new FileReader();
                reader.onloadend = async () => {
                    const rawBase64 = reader.result as string;
                    const compressed = await compressImage(rawBase64);
                    resolve(compressed);
                };
                reader.readAsDataURL(blob);
            });
        } catch (e) {
            continue;
        }
    }
    return null;
}

export const StyleEditorModal: React.FC<StyleEditorModalProps> = ({ style, axes, onSave, onClose }) => {
    const [formData, setFormData] = useState(newStyleTemplate(axes));
    const [activeTab, setActiveTab] = useState('general');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isImprovingPrompt, setIsImprovingPrompt] = useState(false);
    const [isAutoFilling, setIsAutoFilling] = useState(false);
    const [imagePrompt, setImagePrompt] = useState(''); 
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // URL Input State
    const [showUrlInput, setShowUrlInput] = useState(false);
    const [urlInput, setUrlInput] = useState('');
    const [isAddingUrl, setIsAddingUrl] = useState(false);

    // Image Viewer & Selection State
    const [viewingIndex, setViewingIndex] = useState<number | null>(null);
    const [selectedExampleIds, setSelectedExampleIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        if(style) {
            const updatedParams = { ...style.parameters };
            axes.forEach(axis => {
                if (!updatedParams[axis.id]) {
                    updatedParams[axis.id] = { min: 0, max: 0 };
                }
            });
            setFormData({ ...style, parameters: updatedParams });
        } else {
            setFormData(newStyleTemplate(axes));
        }
    }, [style, axes]);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleParamChange = (axisId: string, limit: 'min' | 'max', value: number) => {
        const clampedValue = Math.max(0, Math.min(10, parseFloat(value.toFixed(1))));
        
        setFormData(prev => {
            const currentRange = prev.parameters[axisId] || { min: 0, max: 0 };
            let newMin = currentRange.min;
            let newMax = currentRange.max;
    
            if (limit === 'min') {
                newMin = clampedValue > newMax ? newMax : clampedValue;
            } else { // limit === 'max'
                newMax = clampedValue < newMin ? newMin : clampedValue;
            }
    
            return {
                ...prev,
                parameters: {
                    ...prev.parameters,
                    [axisId]: { min: newMin, max: newMax }
                }
            };
        });
    };

    const handleAddUrlExample = async () => {
        if (!urlInput.trim()) return;
        setIsAddingUrl(true);
        
        const url = urlInput.trim();
        let finalValue = url;
        let isBase64 = false;

        const base64Data = await fetchImageAsBase64(url);
        if (base64Data) {
            finalValue = base64Data;
            isBase64 = true;
        } else {
            console.warn("Could not fetch image data. Saving as URL link.");
        }

        // If converted to Base64, it's type 'file' (embedded data). If not, it's 'url'.
        const newExample: Example = { 
            id: crypto.randomUUID(), 
            type: isBase64 ? 'file' : 'url', 
            value: finalValue 
        };
        
        setFormData(prev => ({ ...prev, examples: [...prev.examples, newExample] }));
        setUrlInput('');
        setShowUrlInput(false);
        setIsAddingUrl(false);
    };
    
    const handleAddExampleByFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const base64 = await fileToBase64(file);
            const newExample: Example = { id: crypto.randomUUID(), type: 'file', value: base64 };
            setFormData(prev => ({ ...prev, examples: [...prev.examples, newExample] }));
        }
    };

    // Helper to ensure we have data for AI
    const ensureExamplesAreData = async (examples: Example[]): Promise<Example[]> => {
        let hasUpdates = false;
        const processed = await Promise.all(examples.map(async (ex) => {
            if (ex.type === 'url' && !ex.value.startsWith('data:')) {
                const base64 = await fetchImageAsBase64(ex.value);
                if (base64) {
                    hasUpdates = true;
                    return { ...ex, type: 'file' as const, value: base64 };
                }
            }
            return ex;
        }));

        if (hasUpdates) {
            // Update state so the user saves the converted versions
            setFormData(prev => ({
                ...prev,
                examples: prev.examples.map(orig => processed.find(p => p.id === orig.id) || orig)
            }));
        }
        return processed;
    };

    const handleImprovePrompt = async () => {
        if (!process.env.API_KEY) {
            alert("API key is not configured.");
            return;
        }
        if (!imagePrompt.trim()) {
            alert("Пожалуйста, введите тему изображения (например, 'Жираф в городе').");
            return;
        }
        
        setIsImprovingPrompt(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const systemInstruction = `
                You are an expert visual prompt engineer specializing in adapting subjects to specific art styles.
                
                Your task is to take a simple subject (e.g., "a giraffe") and the name/description of an Art Style, and rewrite the subject description to fully embody that style visually.
                
                Focus heavily on:
                - Textures (e.g., "fingerprints on plasticine", "rough canvas", "glitch artifacts")
                - Materials (e.g., "clay", "oil paint", "neon gas", "pixels")
                - Lighting (e.g., "studio softbox", "harsh cyber-noir", "flat daylight")
                - Technique (e.g., "stop-motion", "impasto", "vector")

                Example Input:
                Subject: "Giraffe in the city"
                Style: "Claymation" (Description: Plasticine animation)
                
                Example Output:
                "A chunky plasticine giraffe with visible thumbprints on its orange clay spots walking through a miniature city. The buildings are made of gray modeling clay with uneven edges. Soft stop-motion studio lighting, shallow depth of field."
                
                Now do this for:
                Style Name: "${formData.name}"
                Style Description: "${formData.description || 'Unknown'}"
                Subject: "${imagePrompt}"
                
                Output ONLY the descriptive prompt text, no intro or quotes.
            `;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: systemInstruction,
            });

            setImagePrompt(response.text.trim());
        } catch (error) {
            console.error("Prompt improvement failed:", error);
            alert("Не удалось улучшить промт.");
        } finally {
            setIsImprovingPrompt(false);
        }
    };
    
    const handleGenerateExample = async () => {
        if (!process.env.API_KEY) {
            alert("API key is not configured.");
            return;
        }

        const selectedOriginals = formData.examples.filter(ex => selectedExampleIds.has(ex.id));
        const hasReferences = selectedOriginals.length > 0;
        let examplesToUse = selectedOriginals;
        
        // Try to convert URL examples to data before generating
        if (hasReferences) {
            examplesToUse = await ensureExamplesAreData(selectedOriginals);
            const validRefs = examplesToUse.filter(ex => ex.value.startsWith('data:image'));
            
            if (validRefs.length === 0) {
                alert("Не удалось скачать выбранные изображения (CORS). Нейросеть не может их увидеть. Попробуйте загрузить файлы вручную.");
                return;
            }
            if (validRefs.length < examplesToUse.length) {
                 if(!confirm(`Некоторые изображения не удалось скачать. Использовать только доступные (${validRefs.length})?`)) {
                    return;
                 }
                 examplesToUse = validRefs;
            }
        }

        setIsGenerating(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            let imageUrl = '';
            const parts: any[] = [];

            if (hasReferences && examplesToUse.length > 0) {
                // Multimodal Generation using References (Gemini 2.5 Flash Image)
                
                // Add reference images
                for (const ref of examplesToUse) {
                    const base64Data = ref.value.split(',')[1];
                    const mimeType = ref.value.split(';')[0].split(':')[1];
                    parts.push({
                        inlineData: {
                            mimeType: mimeType,
                            data: base64Data
                        }
                    });
                }

                // Add prompt
                const promptText = `Generate an image of: "${imagePrompt}". 
                
                CRITICAL INSTRUCTION:
                The provided reference images convey EXCLUSIVELY the STYLE (texture, color palette, lighting, artistic technique, medium). 
                Do NOT copy the composition, pose, layout, or specific objects from the reference images.
                
                Strictly transfer the visual style of the references onto the subject "${imagePrompt}".`;
                
                parts.push({ text: promptText });
            } else {
                // Text-to-Image only (using Gemini 2.5 Flash Image)
                let finalPrompt = imagePrompt.trim();
                if (!finalPrompt) {
                    finalPrompt = `Visual representation of style: ${formData.name}. ${formData.description}. Cinematic, high resolution.`;
                } else {
                    finalPrompt = `${finalPrompt}, in the style of ${formData.name}`;
                    if (formData.description) {
                        finalPrompt += `. Style description: ${formData.description}`;
                    }
                }
                parts.push({ text: finalPrompt });
            }

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts },
                config: {
                    responseModalities: [Modality.IMAGE],
                },
            });

            const candidates = response.candidates;
            if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts) {
                    for (const part of candidates[0].content.parts) {
                    if (part.inlineData) {
                        const base64ImageBytes = part.inlineData.data;
                        const rawUrl = `data:image/png;base64,${base64ImageBytes}`;
                        // COMPRESS GENERATED IMAGE
                        imageUrl = await compressImage(rawUrl);
                        break;
                    }
                    }
            }

            if (!imageUrl) throw new Error("No image data in response");

            const newExample: Example = { id: crypto.randomUUID(), type: 'generated', value: imageUrl };
            setFormData(prev => ({ ...prev, examples: [...prev.examples, newExample] }));

        } catch (error) {
            console.error("Image generation failed:", error);
            alert("Не удалось сгенерировать изображение. " + (error instanceof Error ? error.message : ""));
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handleAutoFillParams = async (examplesToUse: Example[] | null = null) => {
        if (!process.env.API_KEY) {
            alert("API key is not configured.");
            return;
        }
        if (!formData.name) {
            alert("Пожалуйста, сначала введите название стиля.");
            return;
        }

        const targetOriginals = examplesToUse || formData.examples;
        if (targetOriginals.length === 0 && !examplesToUse) {
             // Just text analysis
        } else {
             // Try converting for analysis too
             await ensureExamplesAreData(targetOriginals);
        }
        
        // Refresh from state in case they were updated by ensureExamplesAreData
        const currentExamples = examplesToUse 
            ? formData.examples.filter(ex => examplesToUse.some(t => t.id === ex.id)) 
            : formData.examples;

        const validExamples = currentExamples.filter(ex => ex.value.startsWith('data:image'));

        if (currentExamples.length > 0 && validExamples.length === 0) {
            alert("Примеры недоступны для анализа (внешние ссылки, блокировка CORS).");
            return;
        }

        setIsAutoFilling(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const axesList = axes.map(a => `ID: ${a.id}, Название: "${a.name}" (${a.description})`).join('\n');
            const examplesCount = validExamples.length;

            let promptText = `
                Проанализируй художественный стиль "${formData.name}".
                Описание стиля: ${formData.description || "Нет описания"}.
                
                Входные данные содержат ${examplesCount} изображений, представляющих этот стиль.
                
                ТВОЯ ЗАДАЧА:
                Для каждой из следующих осей оцени этот стиль по шкале от 0 до 10 на основе ВИЗУАЛЬНОГО АНАЛИЗА предоставленных изображений и описания.
                Верни диапазон (min и max), где min чуть меньше оценки, а max чуть больше (разброс примерно 1-2 единицы), чтобы отразить вариативность стиля.
                
                Оси:
                ${axesList}
            `;

            const parts: any[] = [{ text: promptText }];

            // Add up to 4 examples to context
            const imagesToSend = validExamples.slice(0, 4);

            imagesToSend.forEach(img => {
                const base64Data = img.value.split(',')[1];
                const mimeType = img.value.split(';')[0].split(':')[1];
                parts.push({
                    inlineData: {
                        mimeType: mimeType,
                        data: base64Data
                    }
                });
            });

            if (imagesToSend.length > 0) {
                promptText += "\n\nИспользуй прикрепленные изображения как ОСНОВНОЙ источник для оценки визуальных характеристик.";
            } else {
                promptText += "\n\n(Примечание: Изображения недоступны для анализа, используй только текстовое описание).";
            }

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { parts },
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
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
                }
            });

            const result = JSON.parse(response.text || "{}");
            
            setFormData(prev => ({
                ...prev,
                parameters: {
                    ...prev.parameters,
                    ...result
                }
            }));

        } catch (error) {
            console.error("Auto-fill failed:", error);
            alert("Не удалось автоматически заполнить параметры.");
        } finally {
            setIsAutoFilling(false);
        }
    };
    
    const handleAnalyzeSelected = () => {
        const selected = formData.examples.filter(ex => selectedExampleIds.has(ex.id));
        if (selected.length === 0) {
            handleAutoFillParams(null);
        } else {
            handleAutoFillParams(selected);
        }
    };

    const handleRemoveExample = (id: string) => {
        setFormData(prev => ({ ...prev, examples: prev.examples.filter(ex => ex.id !== id) }));
        if (selectedExampleIds.has(id)) {
            const newSet = new Set(selectedExampleIds);
            newSet.delete(id);
            setSelectedExampleIds(newSet);
        }
    };

    const handleToggleSelect = (id: string) => {
        const newSet = new Set(selectedExampleIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedExampleIds(newSet);
    };

    const handleSubmit = () => {
        onSave({ id: style?.id || '', ...formData });
    };

    const TabButton: React.FC<{ tabName: string; label: string }> = ({ tabName, label }) => (
        <button onClick={() => setActiveTab(tabName)} className={`px-4 py-2 text-sm font-medium rounded-t-lg ${activeTab === tabName ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-700/50'}`}>{label}</button>
    );

    // Image Viewer Logic
    const openViewer = (index: number) => setViewingIndex(index);
    const closeViewer = () => setViewingIndex(null);
    const nextImage = (e: React.MouseEvent) => { e.stopPropagation(); setViewingIndex(prev => (prev !== null && prev < formData.examples.length - 1 ? prev + 1 : 0)); };
    const prevImage = (e: React.MouseEvent) => { e.stopPropagation(); setViewingIndex(prev => (prev !== null && prev > 0 ? prev - 1 : formData.examples.length - 1)); };

    return (
        <>
            <Modal title={style ? "Редактировать Стиль" : "Создать Стиль"} onClose={onClose}>
                <div className="border-b border-gray-600 mb-4">
                    <TabButton tabName="general" label="Основное" />
                    <TabButton tabName="params" label="Параметры" />
                    <TabButton tabName="examples" label="Примеры" />
                </div>

                <div className="space-y-4">
                    {activeTab === 'general' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Название</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="mt-1 w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Описание</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} rows={3} className="mt-1 w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Цвет</label>
                                <input type="color" name="color" value={formData.color} onChange={handleChange} className="w-16 h-10 p-1 bg-gray-700 border border-gray-600 rounded-md cursor-pointer"/>
                            </div>
                        </div>
                    )}
                    
                    {activeTab === 'params' && (
                        <div>
                            <div className="mb-4 flex justify-end">
                                <button 
                                    onClick={() => handleAutoFillParams(null)} 
                                    disabled={isAutoFilling || !formData.name}
                                    className="text-xs bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 disabled:from-gray-700 disabled:to-gray-700 text-white font-bold py-2 px-3 rounded-md flex items-center gap-2 transition-all shadow-lg"
                                    title="Автоматически выставить параметры на основе названия и примеров"
                                >
                                    {isAutoFilling ? <icons.Spinner className="w-4 h-4 animate-spin"/> : <icons.Sparkles className="w-4 h-4"/>}
                                    <span>AI Авто-подбор (Все примеры)</span>
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                {axes.map(axis => {
                                    const range = formData.parameters[axis.id] || { min: 0, max: 0 };
                                    const minPercent = (range.min / 10) * 100;
                                    const maxPercent = (range.max / 10) * 100;

                                    return (
                                        <div key={axis.id}>
                                            <div className="flex justify-between items-baseline">
                                                <label className="block text-sm font-medium text-gray-300">{axis.name}</label>
                                                <span className="text-xs font-mono text-gray-400">{range.min.toFixed(1)} - {range.max.toFixed(1)}</span>
                                            </div>
                                            <div className="relative h-8 flex items-center mt-2">
                                                <div className="relative w-full h-1.5 bg-gray-600 rounded-full">
                                                    <div
                                                        className="absolute h-1.5 bg-blue-500 rounded-full"
                                                        style={{ left: `${minPercent}%`, width: `${maxPercent - minPercent}%` }}
                                                    />
                                                </div>
                                                <input
                                                    type="range" min="0" max="10" step="0.1" value={range.min}
                                                    onChange={e => handleParamChange(axis.id, 'min', parseFloat(e.target.value))}
                                                    className="absolute w-full h-1.5 appearance-none bg-transparent pointer-events-none slider-thumb"
                                                />
                                                <input
                                                    type="range" min="0" max="10" step="0.1" value={range.max}
                                                    onChange={e => handleParamChange(axis.id, 'max', parseFloat(e.target.value))}
                                                    className="absolute w-full h-1.5 appearance-none bg-transparent pointer-events-none slider-thumb"
                                                />
                                            </div>
                                        </div>
                                    )
                                })}
                                <style>{`
                                    .slider-thumb { z-index: 10; }
                                    .slider-thumb::-webkit-slider-thumb {
                                        -webkit-appearance: none; appearance: none; width: 18px; height: 18px;
                                        background: #fff; border: 2px solid #3b82f6; border-radius: 50%;
                                        cursor: pointer; pointer-events: auto; margin-top: -1px;
                                    }
                                    .slider-thumb::-moz-range-thumb {
                                        width: 14px; height: 14px; background: #fff; border: 2px solid #3b82f6;
                                        border-radius: 50%; cursor: pointer; pointer-events: auto;
                                    }
                                `}</style>
                            </div>
                        </div>
                    )}
                    
                    {activeTab === 'examples' && (
                        <div className="space-y-4">
                            {/* AI Generation Section */}
                            <div className="p-4 bg-gray-800/80 rounded-lg border border-gray-700">
                                <label className="block text-sm font-bold text-blue-400 mb-2 flex items-center gap-2">
                                    <icons.Sparkles className="w-4 h-4"/>
                                    AI Генератор Примеров (Gemini 2.5)
                                </label>
                                <div className="space-y-2">
                                    <textarea 
                                        value={imagePrompt}
                                        onChange={(e) => setImagePrompt(e.target.value)}
                                        placeholder="Опишите объект (например: 'Жираф в центре мегаполиса')..."
                                        rows={3}
                                        className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none placeholder-gray-500 resize-none"
                                    />
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={handleImprovePrompt}
                                            disabled={isImprovingPrompt || !imagePrompt}
                                            className="flex-1 text-xs bg-purple-600/50 hover:bg-purple-600 border border-purple-500/50 disabled:bg-gray-700 disabled:border-gray-600 disabled:text-gray-500 text-white font-semibold py-2 px-3 rounded-md flex items-center justify-center gap-2 transition-colors"
                                        >
                                            {isImprovingPrompt ? <icons.Spinner className="w-3 h-3 animate-spin"/> : <icons.LightBulb className="w-3 h-3"/>}
                                            <span>Улучшить промт (AI)</span>
                                        </button>
                                        <button 
                                            onClick={handleGenerateExample}
                                            disabled={isGenerating}
                                            className={`flex-1 text-xs font-bold py-2 px-3 rounded-md flex items-center justify-center gap-2 transition-all shadow-md
                                                ${selectedExampleIds.size > 0 
                                                    ? 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500'
                                                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500'
                                                } disabled:from-gray-700 disabled:to-gray-700 disabled:text-gray-500 text-white
                                            `}
                                        >
                                            {isGenerating ? <icons.Spinner className="w-3 h-3 animate-spin"/> : <icons.Sparkles className="w-3 h-3"/>}
                                            <span>
                                                {selectedExampleIds.size > 0 
                                                    ? `Генерировать по референсам (${selectedExampleIds.size})` 
                                                    : "Генерировать"}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Upload & Analyze Controls */}
                            <div className="flex flex-col gap-2 pt-2 border-t border-gray-700/50">
                                <div className="flex gap-2">
                                    <button onClick={() => fileInputRef.current?.click()} className="flex-1 text-sm bg-gray-700 hover:bg-gray-600 py-2 px-3 rounded-md flex items-center justify-center gap-2 text-gray-300 transition-colors">
                                        <icons.Upload className="w-4 h-4"/> Загрузить файл
                                    </button>
                                    <input type="file" ref={fileInputRef} onChange={handleAddExampleByFile} className="hidden" accept="image/*" />
                                    
                                    <button 
                                        onClick={() => setShowUrlInput(!showUrlInput)} 
                                        className={`flex-1 text-sm py-2 px-3 rounded-md flex items-center justify-center gap-2 transition-colors ${showUrlInput ? 'bg-gray-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'}`}
                                    >
                                        <icons.Link className="w-4 h-4"/> Добавить URL
                                    </button>
                                </div>

                                {showUrlInput && (
                                    <div className="flex gap-2 items-center animate-fade-in">
                                        <input 
                                            type="text" 
                                            value={urlInput} 
                                            onChange={e => setUrlInput(e.target.value)} 
                                            placeholder="https://example.com/image.jpg"
                                            className="flex-grow bg-gray-900 border border-gray-600 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                                            onKeyDown={e => e.key === 'Enter' && handleAddUrlExample()}
                                        />
                                        <button 
                                            onClick={handleAddUrlExample}
                                            disabled={!urlInput || isAddingUrl}
                                            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md text-sm font-bold disabled:bg-gray-700 disabled:text-gray-500"
                                        >
                                            {isAddingUrl ? <icons.Spinner className="w-4 h-4 animate-spin"/> : 'OK'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto mt-2 p-1">
                                {formData.examples.map((ex, index) => {
                                    const isAIReady = ex.type === 'file' || ex.type === 'generated' || ex.value.startsWith('data:image');
                                    return (
                                        <div 
                                            key={ex.id} 
                                            className={`relative group aspect-square bg-gray-800 rounded-md overflow-hidden border-2 transition-all cursor-pointer
                                                ${selectedExampleIds.has(ex.id) ? 'border-blue-500 ring-2 ring-blue-500/50' : 'border-gray-700 hover:border-gray-500'}
                                            `}
                                            onClick={() => handleToggleSelect(ex.id)}
                                        >
                                            <img src={ex.value} className="w-full h-full object-cover" loading="lazy" alt="Example"/>
                                            
                                            {/* Type Indicator */}
                                            {ex.type === 'generated' && <span className="absolute bottom-1 left-1 text-[8px] bg-purple-600/90 text-white px-1 rounded pointer-events-none shadow-sm">AI</span>}
                                            
                                            {/* AI Capability Indicator */}
                                            <div className={`absolute top-1 right-1 p-1 rounded-full backdrop-blur-sm ${isAIReady ? 'bg-green-500/20 text-green-400' : 'bg-gray-900/50 text-gray-400'}`} title={isAIReady ? "Сохранено в проекте (Ready for Export/AI)" : "Только ссылка (Не сохранится в файле)"}>
                                                {isAIReady ? <icons.Sparkles className="w-3 h-3"/> : <icons.Eye className="w-3 h-3"/>}
                                            </div>
                                            
                                            {/* Selection Indicator */}
                                            {selectedExampleIds.has(ex.id) && (
                                                <div className="absolute top-1 left-1 bg-blue-500 rounded-full p-0.5 shadow-sm">
                                                    <icons.Check className="w-3 h-3 text-white" />
                                                </div>
                                            )}

                                            {/* Action Buttons Overlay */}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); openViewer(index); }}
                                                    className="bg-gray-800/80 hover:bg-blue-600 text-white p-1.5 rounded-full"
                                                    title="Просмотр"
                                                >
                                                    <icons.Eye className="w-4 h-4"/>
                                                </button>
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleRemoveExample(ex.id); }}
                                                    className="bg-gray-800/80 hover:bg-red-600 text-white p-1.5 rounded-full"
                                                    title="Удалить"
                                                >
                                                    <icons.Trash className="w-4 h-4"/>
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            
                            {formData.examples.length > 0 && (
                                <button 
                                    onClick={handleAnalyzeSelected}
                                    disabled={isAutoFilling}
                                    className={`w-full mt-2 text-sm font-bold py-3 px-4 rounded-md flex items-center justify-center gap-2 transition-all shadow-md
                                        ${selectedExampleIds.size > 0 
                                            ? 'bg-green-600 hover:bg-green-500 text-white' 
                                            : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                                        }
                                    `}
                                >
                                    {isAutoFilling ? <icons.Spinner className="w-4 h-4 animate-spin"/> : <icons.Sliders className="w-4 h-4"/>}
                                    <span>
                                        {selectedExampleIds.size > 0 
                                            ? `Переоценить параметры по выбранным (${selectedExampleIds.size})` 
                                            : "Переоценить параметры по всем примерам"
                                        }
                                    </span>
                                </button>
                            )}
                        </div>
                    )}

                    <div className="flex justify-end space-x-3 pt-4 border-t border-gray-600 mt-4">
                        <button onClick={onClose} className="bg-gray-600 hover:bg-gray-500 py-2 px-4 rounded-md">Отмена</button>
                        <button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700 py-2 px-4 rounded-md">Сохранить</button>
                    </div>
                </div>
            </Modal>

            {/* FULL SCREEN IMAGE VIEWER */}
            {viewingIndex !== null && (
                <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center" onClick={closeViewer}>
                    <button 
                        className="absolute top-4 right-4 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
                        onClick={closeViewer}
                    >
                        <icons.X className="w-8 h-8" />
                    </button>

                    <button 
                        className="absolute left-4 text-white p-4 rounded-full hover:bg-white/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                        onClick={prevImage}
                        disabled={formData.examples.length <= 1}
                    >
                        <icons.ChevronLeft className="w-10 h-10" />
                    </button>

                    <div className="relative max-w-[90vw] max-h-[90vh]" onClick={e => e.stopPropagation()}>
                        <img 
                            src={formData.examples[viewingIndex].value} 
                            className="max-w-full max-h-[85vh] object-contain rounded-md shadow-2xl"
                            alt="Example view"
                        />
                        <div className="absolute bottom-[-30px] left-0 right-0 text-center text-gray-400 text-sm">
                            {viewingIndex + 1} / {formData.examples.length}
                            {formData.examples[viewingIndex].type === 'generated' && " (AI Generated)"}
                        </div>
                    </div>

                    <button 
                        className="absolute right-4 text-white p-4 rounded-full hover:bg-white/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                        onClick={nextImage}
                        disabled={formData.examples.length <= 1}
                    >
                        <icons.ChevronRight className="w-10 h-10" />
                    </button>
                </div>
            )}
        </>
    );
};
