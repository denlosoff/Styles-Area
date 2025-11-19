
import React, { useState, useCallback, useMemo, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import Scene3D from './components/Scene3D.tsx';
import Controls from './components/Controls.tsx';
import Scene2D from './components/Scene2D.tsx';
import NavigationPanel from './components/NavigationPanel.tsx';
import UmapScene from './components/UmapScene.tsx';
import VisualizationControls from './components/VisualizationControls.tsx';
import { UMAP } from 'umap-js';
import { icons } from './components/icons.tsx';
import { GapAnalysisModal } from './components/GapAnalysisModal.tsx';
import { ImageAnalysisModal } from './components/ImageAnalysisModal.tsx';
import type { Style, Axis, Range, StyleProjection } from './types.ts';
import { INITIAL_AXES, INITIAL_STYLES } from './data.ts';

type ViewMode = '3d' | '2d' | 'umap';
type ProjectionPlane = 'xy' | 'yz' | 'xz';

const STORAGE_KEY = 'style-space-data';

const Loader = () => (
    <Html center>
        <div className="flex flex-col items-center justify-center text-white pointer-events-none min-w-[200px]">
            <div className="bg-gray-900/80 backdrop-blur-sm p-4 rounded-lg flex flex-col items-center gap-3 border border-gray-700 shadow-2xl">
                <icons.Spinner className="w-8 h-8 animate-spin text-blue-500"/>
                <span className="font-mono text-sm whitespace-nowrap">Рендеринг сцены...</span>
            </div>
        </div>
    </Html>
);

const App: React.FC = () => {
  // LOAD STATE FROM LOCAL STORAGE OR INIT
  const [axes, setAxes] = useState<Axis[]>(() => {
      try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
              const parsedData = JSON.parse(saved);
              const parsedAxes = parsedData.axes;
              // Basic check if data seems valid
              if (Array.isArray(parsedAxes) && parsedAxes.length > 0) {
                 return parsedAxes;
              }
          }
          return INITIAL_AXES;
      } catch (e) {
          console.error("Failed to load axes from storage, using defaults", e);
          return INITIAL_AXES; 
      }
  });

  const [styles, setStyles] = useState<Style[]>(() => {
      try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
              const parsedData = JSON.parse(saved);
              if (Array.isArray(parsedData.styles) && parsedData.styles.length > 0) {
                  return parsedData.styles;
              }
          }
          return INITIAL_STYLES;
      } catch (e) {
           console.error("Failed to load styles from storage, using defaults", e);
           return INITIAL_STYLES; 
      }
  });

  const [axisMapping, setAxisMapping] = useState<{x: string, y: string, z: string}>(() => {
      try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
              const parsed = JSON.parse(saved);
              if (parsed.axisMapping) return parsed.axisMapping;
          }
      } catch { }
      
      // Default mapping based on initial IDs
      return {
          x: 'axis-simplicity', 
          y: 'axis-abstract', 
          z: 'axis-texture', 
      };
  });

  // Smart LocalStorage Saving with Fallback
  useEffect(() => {
      const saveData = (data: any) => {
          try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
          } catch (e) {
              console.warn("Storage full. Attempting to save without images...");
              // Strategy: Remove heavy 'file' type examples (images) from styles to save at least the structure
              if (data.styles) {
                  const liteStyles = data.styles.map((s: Style) => ({
                      ...s,
                      examples: s.examples.filter((ex: any) => ex.type !== 'file' && !ex.value.startsWith('data:image'))
                  }));
                  try {
                      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, styles: liteStyles }));
                      console.log("Saved lite version (structure only).");
                  } catch (e2) {
                      console.error("Critical: Failed to save even lite version.", e2);
                  }
              }
          }
      };

      saveData({ axes, styles, axisMapping });
  }, [axes, styles, axisMapping]);


  const [viewMode, setViewMode] = useState<ViewMode>('3d');
  const [projection, setProjection] = useState<StyleProjection[] | null>(null);
  const [isProjecting, setIsProjecting] = useState(false);
  const [selectedStyleId, setSelectedStyleId] = useState<string | null>(null);
  
  const [inspectorPoint, setInspectorPoint] = useState<[number, number, number] | null>(null);
  const [isPickerActive, setIsPickerActive] = useState<boolean>(false);
  const [isGapAnalysisOpen, setIsGapAnalysisOpen] = useState(false);
  const [isImageAnalysisOpen, setIsImageAnalysisOpen] = useState(false);

  const [globalOpacity, setGlobalOpacity] = useState(0.4);
  const [globalSize, setGlobalSize] = useState(1.0);
  const [showLabels, setShowLabels] = useState(true);
  const [showZeroDensityZones, setShowZeroDensityZones] = useState(false);

  const [densityRange, setDensityRange] = useState({ min: 0, max: styles.length });
  const [highlightDensity, setHighlightDensity] = useState(true);

  const [projectionPlane, setProjectionPlane] = useState<ProjectionPlane>('xy');


  const styleDensities = useMemo(() => {
    const densities = new Map<string, number>();
    if (styles.length < 2) {
      styles.forEach(s => densities.set(s.id, 0));
      return densities;
    }

    const checkOverlap = (range1: Range | undefined, range2: Range | undefined) => {
      if (!range1 || !range2) return false;
      return Math.max(range1.min, range2.min) <= Math.min(range1.max, range2.max);
    };

    for (let i = 0; i < styles.length; i++) {
      const styleA = styles[i];
      let intersections = 0;
      for (let j = 0; j < styles.length; j++) {
        if (i === j) continue;
        const styleB = styles[j];
        const xParamsA = styleA.parameters[axisMapping.x];
        const yParamsA = styleA.parameters[axisMapping.y];
        const zParamsA = styleA.parameters[axisMapping.z];
        const xParamsB = styleB.parameters[axisMapping.x];
        const yParamsB = styleB.parameters[axisMapping.y];
        const zParamsB = styleB.parameters[axisMapping.z];

        if (checkOverlap(xParamsA, xParamsB) && checkOverlap(yParamsA, yParamsB) && checkOverlap(zParamsA, zParamsB)) {
          intersections++;
        }
      }
      densities.set(styleA.id, intersections);
    }
    return densities;
  }, [styles, axisMapping]);

  const maxDensity = useMemo(() => {
    if (styleDensities.size === 0) return 0;
    return Math.max(0, ...Array.from(styleDensities.values()));
  }, [styleDensities]);

  useEffect(() => {
    setDensityRange(prev => {
        if (prev.max >= maxDensity) return { min: prev.min, max: maxDensity };
        return prev;
    });
  }, [maxDensity]);
  
  const runUmapProjection = useCallback(async () => {
    if (!styles.length || !axes.length || styles.length < 3) {
        alert("Для UMAP проекции необходимо как минимум 3 стиля и 1 ось.");
        setViewMode('3d');
        return;
    };

    setIsProjecting(true);
    await new Promise(resolve => setTimeout(resolve, 50)); 

    try {
        const SAMPLES_PER_STYLE = 30;
        const sortedAxes = [...axes].sort((a, b) => a.id.localeCompare(b.id));
        const axisOrder = sortedAxes.map(a => a.id);

        const allVectors: number[][] = [];
        const vectorStyleMap: number[] = []; // Maps vector index to style index

        // 1. Generate Monte Carlo Samples
        styles.forEach((style, styleIndex) => {
            for (let i = 0; i < SAMPLES_PER_STYLE; i++) {
                const vector: number[] = [];
                axisOrder.forEach(axisId => {
                    const range = style.parameters[axisId] || { min: 5, max: 5 };
                    const val = range.min + Math.random() * (range.max - range.min);
                    vector.push(isNaN(val) ? 5 : val);
                });
                allVectors.push(vector);
                vectorStyleMap.push(styleIndex);
            }
        });

        // 2. Run UMAP
        const umap = new UMAP({
            nComponents: 3,
            nNeighbors: 15,
            minDist: 0.1,
            spread: 1.0,
        } as any);

        const embeddings = umap.fit(allVectors) as number[][];

        // 3. Normalize
        const dims = [0, 1, 2];
        const minMax = dims.map(d => embeddings.reduce((acc: { min: number; max: number }, val: number[]) => ({
            min: Math.min(acc.min, val[d]),
            max: Math.max(acc.max, val[d]),
        }), { min: Infinity, max: -Infinity }));

        const normalized = embeddings.map((emb: number[]) => {
            return dims.map(d => {
                const range = minMax[d].max - minMax[d].min;
                if (Math.abs(range) < 1e-6) return 0;
                const val = ((emb[d] - minMax[d].min) / range) * 20 - 10;
                return isNaN(val) ? 0 : val;
            }) as [number, number, number];
        });

        // 4. Re-group
        const styleProjections: StyleProjection[] = styles.map((style, styleIndex) => {
            const styleSamples: [number, number, number][] = [];
            
            for(let i=0; i<normalized.length; i++) {
                if (vectorStyleMap[i] === styleIndex) {
                    styleSamples.push(normalized[i]);
                }
            }

            // Calculate Centroid
            const centroid: [number, number, number] = [0, 0, 0];
            let validPoints = 0;
            styleSamples.forEach(p => {
                if (!isNaN(p[0])) {
                    centroid[0] += p[0];
                    centroid[1] += p[1];
                    centroid[2] += p[2];
                    validPoints++;
                }
            });
            if (validPoints > 0) {
                centroid[0] /= validPoints;
                centroid[1] /= validPoints;
                centroid[2] /= validPoints;
            }

            return {
                id: style.id,
                centroid: centroid,
                samples: styleSamples
            };
        });

        setProjection(styleProjections);
    } catch (error) {
        console.error("UMAP projection failed:", error);
        alert(`Ошибка UMAP проекции: ${error instanceof Error ? error.message : String(error)}`);
        setViewMode('3d');
    } finally {
        setIsProjecting(false);
    }
  }, [styles, axes]);
  
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    setInspectorPoint(null);
    if (mode === 'umap' && !projection) {
        runUmapProjection();
    }
  };

  // Inspector Handlers
  const handleSetInspectorPoint = useCallback((point: [number, number, number] | null) => {
    setInspectorPoint(point);
    setIsPickerActive(false);
  }, []);

  const handleTogglePicker = useCallback(() => {
    setIsPickerActive(prev => !prev);
  }, []);


  // Style Handlers
  const addStyle = (newStyle: Omit<Style, 'id'> & { id?: string }) => {
    const id = newStyle.id || crypto.randomUUID();
    setStyles(prev => [...prev, { ...newStyle, id }]);
    setProjection(null);
    return id;
  };

  const removeStyle = (id: string) => {
    setStyles(prev => prev.filter(s => s.id !== id));
    if (selectedStyleId === id) {
        setSelectedStyleId(null);
    }
    setProjection(null);
  };
  
  const updateStyle = (id: string, updatedStyle: Style) => {
      setStyles(prev => prev.map(s => s.id === id ? updatedStyle : s));
      setProjection(null);
  };

  const handleSelectStyle = (id: string) => {
    setSelectedStyleId(prevId => (prevId === id ? null : id));
  };

  const handleDeselect = () => {
    setSelectedStyleId(null);
  };
  
  const handleAutoAssignStyleRanges = (axisId: string, ranges: Record<string, { min: number; max: number }>) => {
    setStyles(prevStyles =>
      prevStyles.map(style => {
        if (ranges[style.id]) {
          const newParameters = {
            ...style.parameters,
            [axisId]: ranges[style.id],
          };
          return { ...style, parameters: newParameters };
        }
        return style;
      })
    );
    setProjection(null);
  };

  // Axis Handlers
  const addAxis = (newAxis: Omit<Axis, 'id'>, ranges?: Record<string, { min: number; max: number }>) => {
    const newId = `axis-${crypto.randomUUID()}`;
    setAxes(prev => [...prev, { ...newAxis, id: newId }]);
    if (ranges) {
      handleAutoAssignStyleRanges(newId, ranges);
    }
    setProjection(null);
  };

  const removeAxis = (id: string) => {
    const newAxes = axes.filter(a => a.id !== id);
    const newStyles = styles.map(style => {
        const newParams = { ...style.parameters };
        delete newParams[id];
        return { ...style, parameters: newParams };
    });
    setStyles(newStyles);
    setAxes(newAxes);
    setProjection(null);

    setAxisMapping(prev => {
        if (prev.x === id || prev.y === id || prev.z === id) {
             return {
                x: newAxes[0]?.id ?? '',
                y: newAxes[1]?.id ?? newAxes[0]?.id ?? '',
                z: newAxes[2]?.id ?? newAxes[1]?.id ?? newAxes[0]?.id ?? '',
            };
        }
        return prev;
    });
  };

  const updateAxis = (id: string, updatedAxis: Axis, ranges?: Record<string, { min: number; max: number }>) => {
    setAxes(prev => prev.map(a => a.id === id ? updatedAxis : a));
    if (ranges) {
      handleAutoAssignStyleRanges(id, ranges);
    }
    setProjection(null);
  };

  const handleExport = () => {
    const dataToExport = {
      axes,
      styles,
      axisMapping
    };
    const jsonString = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'style-space-export.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result;
        if (typeof text !== 'string') throw new Error("File content is not a string.");
        const importedData = JSON.parse(text);

        if (!importedData.axes || !Array.isArray(importedData.axes) || !importedData.styles || !Array.isArray(importedData.styles)) {
          throw new Error("Invalid file format. 'axes' and 'styles' arrays are required.");
        }

        setAxes(importedData.axes);
        setStyles(importedData.styles);
        if (importedData.axisMapping) {
             setAxisMapping(importedData.axisMapping);
        }
        setProjection(null);
        
        if (!importedData.axisMapping) {
            const newAxes = importedData.axes as Axis[];
            if (newAxes.length > 0) {
                setAxisMapping({
                    x: newAxes[0]?.id ?? '',
                    y: newAxes[1]?.id ?? newAxes[0]?.id ?? '',
                    z: newAxes[2]?.id ?? newAxes[1]?.id ?? newAxes[0]?.id ?? '',
                });
            } else {
                setAxisMapping({ x: '', y: '', z: '' });
            }
        }
        
      } catch (error) {
        console.error("Import failed:", error);
        alert(`Ошибка импорта: ${error instanceof Error ? error.message : String(error)}`);
      }
    };
    reader.readAsText(file);
  };

  const handleAxisMappingChange = (axisToChange: 'x' | 'y' | 'z', newAxisId: string) => {
    const currentMapping = axisMapping;
    if (newAxisId === currentMapping[axisToChange]) return;
    const newMapping = { ...currentMapping };
    newMapping[axisToChange] = newAxisId;
    setAxisMapping(newMapping);
  };

  // Memoize renderer config to avoid context loss/re-creation issues
  const glConfig = useMemo(() => ({ 
      outputColorSpace: THREE.SRGBColorSpace, 
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance' as const,
      antialias: true,
      stencil: false,
      depth: true,
      alpha: true
  }), []);
  const cameraConfig = useMemo(() => ({ position: [10, 10, 10], fov: 45 } as const), []);

  const onCanvasCreated = useCallback((state: any) => {
      const gl = state.gl as THREE.WebGLRenderer;
      // Prevent context loss from killing the app without a way to recover
      const handleContextLost = (event: Event) => {
          event.preventDefault();
          console.warn('WebGL Context Lost - Attempting to restore...');
      };
      
      const handleContextRestored = () => {
          console.log('WebGL Context Restored');
          // Trigger a light update to refresh scene by clearing projection/cache
          setProjection(null); 
      };

      gl.domElement.addEventListener('webglcontextlost', handleContextLost, false);
      gl.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);
  }, []);

  return (
    <div className="flex h-screen bg-gray-900">
      <NavigationPanel
        onExport={handleExport}
        onImport={handleImport}
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
        axes={axes}
        axisMapping={axisMapping}
        onAxisMappingChange={handleAxisMappingChange}
        styles={styles}
        projection={projection as any}
        inspectorPoint={inspectorPoint}
        onSetInspectorPoint={handleSetInspectorPoint}
        isPickerActive={isPickerActive}
        onTogglePicker={handleTogglePicker}
        onSelectStyle={handleSelectStyle}
        onOpenGapAnalysis={() => setIsGapAnalysisOpen(true)}
        onOpenImageAnalysis={() => setIsImageAnalysisOpen(true)}
      />

      <div className="flex-grow relative flex flex-col bg-gray-900">
        <VisualizationControls
            opacity={globalOpacity}
            onOpacityChange={setGlobalOpacity}
            size={globalSize}
            onSizeChange={setGlobalSize}
            labelsVisible={showLabels}
            onLabelsVisibleChange={setShowLabels}
            maxDensity={maxDensity}
            densityRange={densityRange}
            onDensityRangeChange={setDensityRange}
            highlightDensity={highlightDensity}
            onHighlightDensityChange={setHighlightDensity}
            showZeroDensityZones={showZeroDensityZones}
            onShowZeroDensityZonesChange={setShowZeroDensityZones}
        />

        {isProjecting && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm text-white pointer-events-none">
                <div className="flex flex-col items-center gap-4">
                    <icons.Spinner className="w-12 h-12 animate-spin text-blue-400"/>
                    <p className="text-lg font-semibold">Генерация облаков точек (Monte Carlo)...</p>
                    <p className="text-xs text-gray-400">Это может занять несколько секунд</p>
                </div>
            </div>
        )}

        {viewMode === '2d' && (
            <div className="absolute inset-0 z-20 bg-gray-900">
                 <Scene2D 
                    styles={styles} 
                    axes={axes} 
                    axisMapping={axisMapping} 
                    selectedStyleId={selectedStyleId} 
                    onSelectStyle={handleSelectStyle} 
                    onDeselect={handleDeselect} 
                    globalOpacity={globalOpacity} 
                    projectionPlane={projectionPlane} 
                    onProjectionPlaneChange={setProjectionPlane} 
                    inspectorPoint={inspectorPoint} 
                    onSetInspectorPoint={handleSetInspectorPoint} 
                    isPickerActive={isPickerActive} 
                    styleDensities={styleDensities} 
                    densityRange={densityRange} 
                    highlightDensity={highlightDensity} 
                />
            </div>
        )}

        <div className={`absolute inset-0 z-10 ${viewMode === '2d' ? 'invisible' : 'visible'}`}>
            <Canvas
                gl={glConfig}
                camera={cameraConfig}
                onCreated={onCanvasCreated}
                dpr={[1, 2]} // Adapt to pixel ratio
            >
                <Suspense fallback={<Loader />}>
                    {viewMode === '3d' && (
                        <Scene3D 
                            styles={styles} 
                            axes={axes} 
                            axisMapping={axisMapping} 
                            selectedStyleId={selectedStyleId} 
                            onSelectStyle={handleSelectStyle} 
                            onDeselect={handleDeselect} 
                            globalOpacity={globalOpacity} 
                            globalSize={globalSize} 
                            showLabels={showLabels} 
                            inspectorPoint={inspectorPoint} 
                            onSetInspectorPoint={handleSetInspectorPoint} 
                            isPickerActive={isPickerActive} 
                            styleDensities={styleDensities} 
                            densityRange={densityRange} 
                            highlightDensity={highlightDensity} 
                            showZeroDensityZones={showZeroDensityZones} 
                        />
                    )}
                    {viewMode === 'umap' && projection && (
                        <UmapScene 
                            styles={styles} 
                            projection={projection} 
                            selectedStyleId={selectedStyleId} 
                            onSelectStyle={handleSelectStyle} 
                            onDeselect={handleDeselect} 
                            globalOpacity={globalOpacity} 
                            globalSize={globalSize} 
                            showLabels={showLabels} 
                            inspectorPoint={inspectorPoint} 
                            onSetInspectorPoint={handleSetInspectorPoint} 
                            isPickerActive={isPickerActive} 
                        />
                    )}
                </Suspense>
            </Canvas>
        </div>
      </div>

      <div className="w-96 flex-shrink-0 bg-gray-800 shadow-2xl border-l border-gray-700">
        <Controls
          styles={styles}
          axes={axes}
          onAddStyle={addStyle}
          onUpdateStyle={updateStyle}
          onRemoveStyle={removeStyle}
          onAddAxis={addAxis}
          onUpdateAxis={updateAxis}
          onRemoveAxis={removeAxis}
          selectedStyleId={selectedStyleId}
          onSelectStyle={handleSelectStyle}
        />
      </div>

      {isGapAnalysisOpen && (
          <GapAnalysisModal 
            styles={styles} 
            axes={axes} 
            onAddStyle={addStyle} 
            onClose={() => setIsGapAnalysisOpen(false)}
            inspectorPoint={inspectorPoint}
            axisMapping={axisMapping}
        />
      )}
      {isImageAnalysisOpen && (
        <ImageAnalysisModal
            styles={styles}
            axes={axes}
            onAddStyle={addStyle}
            onClose={() => setIsImageAnalysisOpen(false)}
            onSelectStyle={handleSelectStyle}
        />
      )}
    </div>
  );
};

export default App;
