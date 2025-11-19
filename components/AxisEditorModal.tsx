import React, { useState, useEffect } from 'react';
import type { Axis, Style } from '../types.ts';
import { Modal } from './Modal.tsx';
import { GoogleGenAI } from "@google/genai";
import { icons } from './icons.tsx';
import { DualRangeSlider } from './DualRangeSlider.tsx';

interface AxisEditorModalProps {
    axis: Axis | null;
    styles: Style[];
    onSave: (axis: Axis, ranges?: Record<string, { min: number; max: number }>) => void;
    onClose: () => void;
}

const newAxisTemplate: Omit<Axis, 'id'> = {
    name: '',
    description: '',
};

export const AxisEditorModal: React.FC<AxisEditorModalProps> = ({ axis, styles, onSave, onClose }) => {
    const [formData, setFormData] = useState(newAxisTemplate);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [generatedRanges, setGeneratedRanges] = useState<Record<string, { min: number; max: number }> | null>(null);
    const [analysisMessage, setAnalysisMessage] = useState('');
    const [isManualMode, setIsManualMode] = useState(false);
    
    useEffect(() => {
        if(axis) {
            setFormData(axis);
        } else {
            setFormData(newAxisTemplate);
        }
    }, [axis]);
    
    // Initialize ranges for manual mode if they don't exist
    useEffect(() => {
        if (isManualMode && !generatedRanges) {
            const initialRanges = styles.reduce((acc, style) => {
                const param = style.parameters[axis?.id || ''];
                acc[style.id] = param ? { min: param.min, max: param.max } : { min: 2, max: 8 };
                return acc;
            }, {} as Record<string, { min: number; max: number }>);
            setGeneratedRanges(initialRanges);
        }
    }, [isManualMode, axis, styles, generatedRanges]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleGenerateDescription = async () => {
        if (!process.env.API_KEY) {
            alert("API key is not configured.");
            return;
        }
        if (!formData.name.trim()) {
            alert("Пожалуйста, введите название оси.");
            return;
        }
        setIsGenerating(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `Создай техничное описание для оси стиля под названием '${formData.name}'. Описание должно быть кратким (1-2 предложения), но подробно раскрывать визуальные критерии и особенности, которые эта ось измеряет. Описание должно быть на русском языке.`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            const description = response.text;
            setFormData(prev => ({ ...prev, description }));
        } catch (error) {
            console.error("Description generation failed:", error);
            alert("Не удалось сгенерировать описание.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleAnalyzeStyles = async () => {
        if (!process.env.API_KEY) {
            alert("API key is not configured.");
            return;
        }
        if (!formData.name.trim()) {
            alert("Пожалуйста, введите название оси для анализа.");
            return;
        }
        setIsAnalyzing(true);
        setAnalysisMessage('');
        setGeneratedRanges(null);

        const stylesData = styles.map(s => ({
            id: s.id,
            name: s.name,
            description: s.description
        }));

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `
              Проанализируй предоставленные стили на основе оси '${formData.name}' (Описание: ${formData.description || 'Нет описания'}).
              Для каждого стиля определи диапазон (min и max значения от 0 до 10), который отражает, насколько сильно стиль выражает характеристику этой оси.
              
              Данные стилей:
              ${JSON.stringify(stylesData)}
              
              Твой ответ ДОЛЖЕН быть валидным JSON-объектом, где ключ - это ID стиля, а значение - объект с ключами 'min' и 'max'.
              Например: {"initial-1": {"min": 2, "max": 5}, "initial-2": {"min": 7, "max": 9}}
            `;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            const textResponse = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsedRanges = JSON.parse(textResponse);
            
            if (typeof parsedRanges !== 'object' || parsedRanges === null) {
                throw new Error("AI response is not a valid object.");
            }

            setGeneratedRanges(parsedRanges);
            setAnalysisMessage(`Анализ завершен! ${Object.keys(parsedRanges).length} стилей было оценено.`);
        } catch (error) {
            console.error("Style analysis failed:", error);
            setAnalysisMessage("Ошибка: не удалось проанализировать стили.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleSubmit = () => {
        onSave({ id: axis?.id || '', ...formData }, generatedRanges);
    };

    if (isManualMode) {
        return (
            <Modal title={`Ручная расстановка: ${formData.name || 'Новая ось'}`} onClose={onClose}>
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-4 -mr-4">
                    {styles.map(style => (
                        <div key={style.id}>
                            <div className="flex justify-between items-baseline">
                                <label className="block text-sm font-medium text-gray-300">{style.name}</label>
                                <span className="text-xs font-mono text-gray-400">
                                    {(generatedRanges?.[style.id]?.min ?? 0).toFixed(1)} - {(generatedRanges?.[style.id]?.max ?? 0).toFixed(1)}
                                </span>
                            </div>
                            <p className="text-xs text-gray-400 mb-2 max-w-md">{style.description}</p>
                            <DualRangeSlider
                                min={0}
                                max={10}
                                step={0.1}
                                value={generatedRanges?.[style.id] || { min: 0, max: 0 }}
                                onChange={newValue => {
                                    setGeneratedRanges(prev => ({
                                        ...prev,
                                        [style.id]: newValue,
                                    }));
                                }}
                            />
                        </div>
                    ))}
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-gray-700 mt-4">
                    <button onClick={() => setIsManualMode(false)} className="bg-gray-600 hover:bg-gray-500 py-2 px-4 rounded-md text-sm">Назад к оси</button>
                    <div className="flex space-x-3">
                        <button onClick={onClose} className="bg-gray-600 hover:bg-gray-500 py-2 px-4 rounded-md">Отмена</button>
                        <button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700 py-2 px-4 rounded-md">Сохранить</button>
                    </div>
                </div>
            </Modal>
        )
    }

    return (
        <Modal title={axis ? "Редактировать Ось" : "Создать Ось"} onClose={onClose}>
            <div className="space-y-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-300">Название</label>
                    <input id="name" type="text" name="name" value={formData.name} onChange={handleChange} className="mt-1 w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2" />
                </div>
                 <div>
                    <div className="flex justify-between items-center mb-1">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-300">Описание</label>
                        <button
                            onClick={handleGenerateDescription}
                            disabled={!formData.name || isGenerating}
                            className="text-xs font-medium text-purple-400 hover:text-purple-300 disabled:text-gray-500 disabled:cursor-not-allowed flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-purple-500/10 transition-colors"
                        >
                            {isGenerating ? <icons.Spinner className="w-4 h-4 animate-spin"/> : <icons.Sparkles className="w-4 h-4"/>}
                            <span>{isGenerating ? 'Генерация...' : 'Сгенерировать с ИИ'}</span>
                        </button>
                    </div>
                    <textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={3} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2" />
                </div>
            </div>

            <div className="pt-4 border-t border-gray-700 mt-6">
                <p className="text-sm font-medium text-gray-300 mb-3">Расстановка стилей</p>
                <div className="flex flex-col sm:flex-row gap-2">
                    <button
                        onClick={handleAnalyzeStyles}
                        disabled={isAnalyzing || !formData.name || styles.length === 0}
                        className="flex-1 flex items-center justify-center gap-2 bg-green-600/50 hover:bg-green-600/80 disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-sm font-bold py-2 px-4 rounded-md transition-colors"
                        title={styles.length === 0 ? "Сначала добавьте стили для анализа" : "Расставить стили по этой оси с помощью ИИ"}
                    >
                        {isAnalyzing ? <icons.Spinner className="w-4 h-4 animate-spin"/> : <icons.Sparkles className="w-4 h-4"/>}
                        <span>{isAnalyzing ? 'Анализ...' : 'Авто-расстановка (AI)'}</span>
                    </button>
                    <button
                        onClick={() => setIsManualMode(true)}
                        disabled={!formData.name || styles.length === 0}
                        className="flex-1 flex items-center justify-center gap-2 bg-indigo-600/50 hover:bg-indigo-600/80 disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-sm font-bold py-2 px-4 rounded-md transition-colors"
                        title={styles.length === 0 ? "Сначала добавьте стили" : "Расставить стили вручную"}
                    >
                        <icons.Sliders className="w-4 h-4"/>
                        <span>Ручная расстановка</span>
                    </button>
                </div>
                {analysisMessage && <p className={`text-xs mt-2 ${analysisMessage.startsWith('Ошибка') ? 'text-red-400' : 'text-green-400'}`}>{analysisMessage}</p>}
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
                <button onClick={onClose} className="bg-gray-600 hover:bg-gray-500 py-2 px-4 rounded-md">Отмена</button>
                <button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700 py-2 px-4 rounded-md">Сохранить</button>
            </div>
        </Modal>
    );
};
