
import React, { useCallback, useEffect, useState, useRef } from 'react';

interface DualRangeSliderProps {
    min: number;
    max: number;
    step: number;
    value: { min: number; max: number };
    onChange: (value: { min: number; max: number }) => void;
}

export const DualRangeSlider: React.FC<DualRangeSliderProps> = ({ min, max, step, value, onChange }) => {
    const [minVal, setMinVal] = useState(value.min);
    const [maxVal, setMaxVal] = useState(value.max);
    const range = useRef<HTMLDivElement>(null);
    const minValRef = useRef(value.min);
    const maxValRef = useRef(value.max);

    // Update internal state if parent value prop changes
    useEffect(() => {
        setMinVal(value.min);
        setMaxVal(value.max);
    }, [value]);

    const getPercent = useCallback((value: number) => {
        if (max === min) return 0;
        return Math.round(((value - min) / (max - min)) * 100);
    }, [min, max]);

    // Set width of the range to decrease from the left side
    useEffect(() => {
        minValRef.current = minVal;
        if (range.current) {
            const minPercent = getPercent(minVal);
            const maxPercent = getPercent(maxValRef.current);
            range.current.style.left = `${minPercent}%`;
            range.current.style.width = `${maxPercent - minPercent}%`;
        }
    }, [minVal, getPercent]);

    // Set width of the range to decrease from the right side
    useEffect(() => {
        maxValRef.current = maxVal;
        if (range.current) {
            const maxPercent = getPercent(maxVal);
            const minPercent = getPercent(minValRef.current);
            range.current.style.width = `${maxPercent - minPercent}%`;
        }
    }, [maxVal, getPercent]);

    const handleMinChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(event.target.value);
        const newValue = Math.min(value, maxVal - step);
        setMinVal(newValue);
    };

    const handleMaxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(event.target.value);
        const newValue = Math.max(value, minVal + step);
        setMaxVal(newValue);
    };
    
    const handleMouseUp = () => {
        onChange({ min: minVal, max: maxVal });
    };

    return (
        <div className="relative h-8 flex items-center">
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={minVal}
                onChange={handleMinChange}
                onMouseUp={handleMouseUp}
                onTouchEnd={handleMouseUp}
                className="thumb thumb--left"
                aria-label="Minimum value"
            />
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={maxVal}
                onChange={handleMaxChange}
                onMouseUp={handleMouseUp}
                onTouchEnd={handleMouseUp}
                className="thumb thumb--right"
                aria-label="Maximum value"
            />

            <div className="relative w-full">
                <div className="absolute w-full rounded h-1.5 bg-gray-600" />
                <div ref={range} className="absolute rounded h-1.5 bg-blue-500" />
            </div>
            <style>{`
                .thumb {
                    pointer-events: none;
                    position: absolute;
                    height: 0;
                    width: 100%;
                    outline: none;
                }

                .thumb--left {
                    z-index: 3;
                }

                .thumb--right {
                    z-index: 4;
                }

                .thumb::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    background-color: #fff;
                    border: 2px solid #3b82f6;
                    border-radius: 50%;
                    cursor: pointer;
                    height: 18px;
                    width: 18px;
                    margin-top: -8px;
                    pointer-events: all;
                    position: relative;
                }

                .thumb::-moz-range-thumb {
                    background-color: #fff;
                    border: 2px solid #3b82f6;
                    border-radius: 50%;
                    cursor: pointer;
                    height: 14px;
                    width: 14px;
                    pointer-events: all;
                    position: relative;
                }
            `}</style>
        </div>
    );
};
