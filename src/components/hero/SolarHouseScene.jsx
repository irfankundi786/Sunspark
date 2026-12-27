import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Garden, House, Lighting, MoodContext } from './kit';

// One shot per hero caption. `shift` slides the picture right, clear of the text (fraction of width).
// The first shot must match the poster image: see Poster in SolarHouse.jsx.
const SHOTS = [
  { position: [10.5, 8.6, 12.5], target: [0.1, 2.2, 0], shift: 0.22, night: 0 },
  { position: [5.2, 9.3, 7.4], target: [-0.7, 5.2, 0], shift: 0.2, night: 0 },
  { position: [10.9, 2.7, 3.9], target: [3.5, 1.55, 0.35], shift: 0.25, night: 0.35 },
  { position: [6.4, 3.4, 13.2], target: [-0.2, 2.7, 0], shift: 0.22, night: 1 },
];
const FOV = 36;
const vectors = SHOTS.map((s) => ({ position: new THREE.Vector3(...s.position), target: new THREE.Vector3(...s.target) }));

function CameraRig({ progress, mood, parallax }) {
  const pointer = useRef({ x: 0, y: 0 });
  const eased = useRef({ x: 0, y: 0, t: progress ? progress.get() * (SHOTS.length - 1) : 0 });
  const target = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (!parallax) return;
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [parallax]);

  useFrame(({ camera, size, clock }, delta) => {
    const step = Math.min(delta, 0.1);
    const e = eased.current;
    e.x = THREE.MathUtils.damp(e.x, pointer.current.x, 2, step);
    e.y = THREE.MathUtils.damp(e.y, pointer.current.y, 2, step);
    e.t = THREE.MathUtils.damp(e.t, progress ? progress.get() * (SHOTS.length - 1) : 0, 5, step);

    const from = Math.min(Math.floor(e.t), SHOTS.length - 2);
    // Each shot holds for a moment before the camera leaves it
    const mix = THREE.MathUtils.smootherstep(e.t - from, 0.12, 0.88);
    const [a, b] = [SHOTS[from], SHOTS[from + 1]];
    camera.position.lerpVectors(vectors[from].position, vectors[from + 1].position, mix);
    target.lerpVectors(vectors[from].target, vectors[from + 1].target, mix);
    mood.night = THREE.MathUtils.lerp(a.night, b.night, mix);

    // Mouse parallax plus a slow drift, both scaled to how close the camera is
    const reach = camera.position.distanceTo(target) / 17;
    camera.position.x += (e.x * 0.9 + Math.sin(clock.elapsedTime * 0.25) * 0.12) * reach;
    camera.position.y -= e.y * 0.45 * reach;
    camera.position.z -= e.x * 0.6 * reach;
    camera.lookAt(target);

    if (progress) {
      // Matches the poster box in SolarHouse.jsx: full stage height, or 72% of its width if narrower
      const scale = Math.min(1, (0.72 * size.width) / (1.25 * size.height));
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / scale));
      const shift = THREE.MathUtils.lerp(a.shift, b.shift, mix) * size.width;
      camera.setViewOffset(size.width, size.height, -shift, 0, size.width, size.height);
    }
  });
  return null;
}

/** Lowers the render resolution step by step if this device cannot hold a smooth frame rate. */
function AdaptiveResolution() {
  const setDpr = useThree((s) => s.setDpr);
  const gl = useThree((s) => s.gl);
  const sample = useRef({ frames: -20, time: 0 });
  useFrame((_, delta) => {
    const s = sample.current;
    s.frames += 1;
    if (s.frames <= 0 || delta > 0.25) return; // ignore start-up and returning from a pause
    s.time += delta;
    if (s.frames < 45) return;
    if (s.time / s.frames > 1 / 42 && gl.getPixelRatio() > 0.7) setDpr(Math.max(0.7, gl.getPixelRatio() * 0.8));
    s.frames = 0;
    s.time = 0;
  });
  return null;
}

function ReadySignal({ onReady }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) onReady();
  });
  return null;
}

/** `progress` (a motion value from 0 to 1) turns on the scroll-driven film used on desktop. */
export default function SolarHouseScene({ active, progress, onReady, onLost }) {
  const mood = useMemo(() => ({ night: 0 }), []);
  const full = Boolean(progress);

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      shadows={full}
      dpr={[1, 1.5]}
      camera={{ position: SHOTS[0].position, fov: FOV, near: 0.5, far: 60 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onLost, { once: true })}
    >
      <MoodContext.Provider value={mood}>
        <CameraRig progress={progress} mood={mood} parallax={full} />
        <Lighting shadows={full} />
        <House />
        <Garden />
      </MoodContext.Provider>
      <AdaptiveResolution />
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
