import React from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useThree } from '@react-three/fiber';
import { Lighting } from '../../src/components/hero/kit';
import { SCENES } from './scenes';

// The images in public/solutions and public/system are exported from this page.
const name = new URLSearchParams(window.location.search).get('scene');
const { Scene, camera, target, fov = 34, size = [1200, 960] } = SCENES[name];

function Aim() {
  useThree((s) => s.camera).lookAt(...target);
  return null;
}

createRoot(document.getElementById('root')).render(
  <div style={{ width: size[0], height: size[1] }}>
    <Canvas shadows dpr={1} camera={{ position: camera, fov, near: 0.5, far: 80 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}>
      <Aim />
      <Lighting shadows />
      <Scene />
    </Canvas>
  </div>
);
