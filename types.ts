
export interface Range {
  min: number;
  max: number;
}

export interface Axis {
  id: string;
  name: string;
  description: string;
}

export interface Example {
    id: string;
    type: 'url' | 'file' | 'generated';
    value: string; // url or dataURL
}

export interface Style {
  id:string;
  name: string;
  description: string;
  parameters: Record<string, Range>; // Key is Axis ID
  color: string;
  opacity: number;
  examples: Example[];
}

export interface StyleProjection {
    id: string;
    centroid: [number, number, number];
    samples: [number, number, number][];
}
