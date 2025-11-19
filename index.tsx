
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import { extend } from '@react-three/fiber';
import {
  AmbientLight,
  DirectionalLight,
  SpotLight,
  PointLight,
  SphereGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  MeshPhysicalMaterial,
  AxesHelper,
  PlaneGeometry,
  BoxGeometry,
  IcosahedronGeometry,
} from 'three';

// Extend React-Three-Fiber with Three.js components
// Note: Mesh, Group, and Color are handled natively by R3F and should not be extended to avoid conflicts.
extend({
  AmbientLight,
  DirectionalLight,
  SpotLight,
  PointLight,
  SphereGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  MeshPhysicalMaterial,
  AxesHelper,
  PlaneGeometry,
  BoxGeometry,
  IcosahedronGeometry,
});

// Augment JSX.IntrinsicElements to avoid TypeScript errors with extended R3F elements
declare global {
  namespace JSX {
    interface IntrinsicElements {
      ambientLight: any;
      directionalLight: any;
      spotLight: any;
      pointLight: any;
      sphereGeometry: any;
      meshBasicMaterial: any;
      meshStandardMaterial: any;
      meshPhysicalMaterial: any;
      axesHelper: any;
      planeGeometry: any;
      boxGeometry: any;
      icosahedronGeometry: any;
      gridHelper: any;
    }
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
