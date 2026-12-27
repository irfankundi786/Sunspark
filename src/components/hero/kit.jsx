import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Parts shared by the live hero scene and the still illustrations in tools/renders.
// Everything is modelled in code: no external models or textures to license or download.
// Units are metres. +z is the front of a building, +x is its right-hand side.

/** Shared, mutable time of day: 0 is golden hour, 1 is night. Read inside useFrame, so it never re-renders. */
export const MoodContext = createContext({ night: 0 });

/** Small seeded generator, so foliage looks the same on every visit. */
function seeded(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function useDisposable(create) {
  const resource = useMemo(create, []);
  useEffect(() => () => resource.dispose(), [resource]);
  return resource;
}

export const Box = ({ size, color, roughness = 0.8, metalness = 0, cast = true, children, ...props }) => (
  <mesh castShadow={cast} receiveShadow {...props}>
    <boxGeometry args={size} />
    {children || <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />}
  </mesh>
);

/** Lit window with a dark frame. Faces +z; rotate for other walls. */
export function Window({ width, height, panes = 1, glow = 1, ...props }) {
  const mood = useContext(MoodContext);
  const material = useRef();
  const room = useDisposable(() =>
    canvasTexture(256, 256, (ctx, w, h) => {
      const wall = ctx.createLinearGradient(0, 0, 0, h);
      wall.addColorStop(0, '#f3b765');
      wall.addColorStop(0.7, '#d98a3d');
      wall.addColorStop(1, '#5e3418');
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, w, h);
      const lamp = ctx.createRadialGradient(w * 0.62, h * 0.3, 2, w * 0.62, h * 0.3, w * 0.55);
      lamp.addColorStop(0, '#fff6dc');
      lamp.addColorStop(0.12, '#ffe2a0');
      lamp.addColorStop(1, 'rgba(255,200,110,0)');
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(70,36,16,0.7)'; // sofa, shelf and lamp cord
      ctx.beginPath();
      ctx.roundRect(w * 0.12, h * 0.68, w * 0.5, h * 0.2, 12);
      ctx.roundRect(w * 0.1, h * 0.76, w * 0.56, h * 0.16, 10);
      ctx.rect(w * 0.78, h * 0.42, w * 0.12, h * 0.5);
      ctx.rect(w * 0.615, 0, 3, h * 0.24);
      ctx.fill();
      for (const x of [0, w * 0.94]) { // curtains
        const cloth = ctx.createLinearGradient(x, 0, x + w * 0.06, 0);
        cloth.addColorStop(0, '#ffe9c4');
        cloth.addColorStop(1, '#c98a4a');
        ctx.fillStyle = cloth;
        ctx.fillRect(x, 0, w * 0.06, h);
      }
    })
  );
  useFrame(() => {
    material.current.emissiveIntensity = glow * (0.85 + mood.night * 0.75);
  });
  const bar = 0.07;
  return (
    <group {...props}>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial ref={material} color="#0e1420" emissive="#ffffff" emissiveMap={room} emissiveIntensity={glow} roughness={0.05} metalness={0.6} envMapIntensity={1.4} />
      </mesh>
      {[-height / 2, height / 2].map((y) => (
        <Box key={y} size={[width + bar, bar, 0.12]} position={[0, y, 0.03]} color="#1c232e" roughness={0.5} />
      ))}
      {Array.from({ length: panes + 1 }, (_, i) => (
        <Box key={i} size={[bar, height, 0.12]} position={[-width / 2 + (i * width) / panes, 0, 0.03]} color="#1c232e" roughness={0.5} />
      ))}
    </group>
  );
}

const PANEL = { width: 1.08, length: 1.75, gap: 0.05 };

/** A row of panels tilted toward +z. `legs` is the height of the rear supports. */
export function PanelRow({ count = 4, tilt = 0.3, legs = 0.5, delay = 0, ...props }) {
  const rowWidth = count * (PANEL.width + PANEL.gap);
  const cells = useDisposable(() =>
    canvasTexture(384, 640, (ctx, w, h) => {
      ctx.fillStyle = '#060d1d';
      ctx.fillRect(0, 0, w, h);
      const cols = 6;
      const rows = 20; // half-cut cells, as on current panels
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const shade = ctx.createLinearGradient((c * w) / cols, (r * h) / rows, ((c + 1) * w) / cols, ((r + 1) * h) / rows);
          shade.addColorStop(0, '#17315f');
          shade.addColorStop(1, '#0c1e42');
          ctx.fillStyle = shade;
          ctx.fillRect((c * w) / cols + 2, (r * h) / rows + 2, w / cols - 4, h / rows - 4);
          ctx.fillStyle = 'rgba(190,210,240,0.16)';
          for (let b = 1; b < 6; b++) ctx.fillRect(((c + b / 6) * w) / cols, (r * h) / rows + 2, 1, h / rows - 4);
        }
      }
      ctx.fillStyle = '#8f9db3';
      ctx.fillRect(0, h / 2 - 2, w, 4);
    })
  );
  const streak = useDisposable(() => {
    const texture = canvasTexture(256, 8, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0.3, 'rgba(255,214,130,0)');
      g.addColorStop(0.5, 'rgba(255,228,170,1)');
      g.addColorStop(0.7, 'rgba(255,214,130,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    texture.repeat.set(0.8, 1);
    texture.offset.x = -1;
    return texture;
  });

  // One slow band of light crosses the row, then rests
  useFrame(({ clock }) => {
    const t = ((clock.elapsedTime + 9 - delay) % 9) / 3.6;
    streak.offset.x = t < 1 ? 1 - t * 1.8 : -1;
  });

  return (
    <group {...props} rotation-x={tilt}>
      {Array.from({ length: count }, (_, i) => {
        const x = (i - (count - 1) / 2) * (PANEL.width + PANEL.gap);
        return (
          <group key={i} position-x={x}>
            <Box size={[PANEL.width, 0.05, PANEL.length]} color="#c9d1dc" roughness={0.35} metalness={0.7} />
            <mesh rotation-x={-Math.PI / 2} position-y={0.028}>
              <planeGeometry args={[PANEL.width - 0.05, PANEL.length - 0.05]} />
              <meshPhysicalMaterial map={cells} roughness={0.62} metalness={0.2} clearcoat={0.55} clearcoatRoughness={0.28} envMapIntensity={0.85} />
            </mesh>
          </group>
        );
      })}
      <mesh rotation-x={-Math.PI / 2} position-y={0.04}>
        <planeGeometry args={[rowWidth, PANEL.length]} />
        <meshBasicMaterial map={streak} transparent opacity={0.24} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {[-rowWidth / 2 + 0.4, 0, rowWidth / 2 - 0.4].map((x) => (
        <Box key={x} size={[0.05, legs, 0.05]} position={[x, -legs / 2 - 0.02, -PANEL.length / 2 + 0.2]} color="#8a94a3" metalness={0.6} roughness={0.4} />
      ))}
    </group>
  );
}

const TRAIL = [1, 0.78, 0.58, 0.4, 0.25];

/**
 * Thin conduit with pulses of light travelling along it, each with a short tail.
 * `night` says what happens after dark: 'rest' (panels make nothing) or 'reverse' (battery gives back).
 */
export function EnergyLine({ points, pulses, speed, night }) {
  const mood = useContext(MoodContext);
  const curve = useMemo(() => {
    const path = new THREE.CurvePath();
    for (let i = 1; i < points.length; i++) {
      path.add(new THREE.LineCurve3(new THREE.Vector3(...points[i - 1]), new THREE.Vector3(...points[i])));
    }
    return path;
  }, [points]);
  const length = useMemo(() => curve.getLength(), [curve]);
  const refs = useRef([]);
  const conduit = useRef();
  const halo = useDisposable(() =>
    canvasTexture(64, 64, (ctx, w) => {
      const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      g.addColorStop(0, 'rgba(150,255,200,0.9)');
      g.addColorStop(0.35, 'rgba(53,194,122,0.4)');
      g.addColorStop(1, 'rgba(53,194,122,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, w);
    })
  );

  useFrame(({ clock }) => {
    const dark = mood.night;
    const resting = night === 'rest' ? THREE.MathUtils.smoothstep(dark, 0.4, 0.7) : 0;
    const reversed = night === 'reverse' && dark > 0.5;
    // Pulses shrink away while the battery changes direction, so none of them jumps
    const strength = night === 'reverse' ? Math.min(1, Math.abs(dark - 0.5) * 8) : 1 - resting;
    conduit.current.color.set('#2a9d66').lerp(IDLE, resting);
    refs.current.forEach((mesh, n) => {
      if (!mesh) return;
      const bead = n % TRAIL.length;
      const head = (clock.elapsedTime * speed + Math.floor(n / TRAIL.length) / pulses) % 1;
      const t = Math.max(0, head - (bead * 0.055) / length);
      curve.getPointAt(reversed ? 1 - t : t, mesh.position);
      mesh.scale.setScalar(Math.max(0.0001, strength * TRAIL[bead] * Math.min(1, Math.sin(head * Math.PI) * 4)));
    });
  });

  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 160, 0.021, 8]} />
        <meshBasicMaterial ref={conduit} color="#2a9d66" toneMapped={false} />
      </mesh>
      {Array.from({ length: pulses * TRAIL.length }, (_, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshBasicMaterial color={i % TRAIL.length ? '#8df5bd' : '#eafff2'} toneMapped={false} />
          {i % TRAIL.length === 0 && (
            <sprite scale={0.36}>
              <spriteMaterial map={halo} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </sprite>
          )}
        </mesh>
      ))}
    </group>
  );
}

const IDLE = new THREE.Color('#33475a');
const PANELS_TO_INVERTER = [
  [1.45, 5.5, 0.75], [1.83, 5.5, 0.75], [1.83, 2.84, 0.75], [3.82, 2.84, 0.75], [3.82, 2.5, 0.75], [3.6, 2.5, 0.75], [3.6, 1.95, 0.75],
];
const INVERTER_TO_BATTERY = [[3.6, 1.35, 0.75], [3.6, 1.0, 0.75]];
const INVERTER_TO_HOUSE = [[3.6, 1.65, 0.95], [3.6, 1.65, 2.4], [3.05, 1.65, 2.4]];

/** Canopy of small instanced leaves around a dark core: one draw call per tree. */
export function Tree({ height = 2.6, leaves = 3200, ...props }) {
  const mesh = useRef();
  useLayoutEffect(() => {
    const random = seeded(Math.round(height * 1000) + 7);
    const item = new THREE.Object3D();
    const color = new THREE.Color();
    const blobs = [[0, 0.72, 0, 0.27], [0.17, 0.6, 0.1, 0.2], [-0.18, 0.62, -0.05, 0.21], [0.02, 0.88, -0.03, 0.18], [0.03, 0.62, -0.18, 0.18]];
    for (let i = 0; i < leaves; i++) {
      const [bx, by, bz, r] = blobs[i % blobs.length];
      const theta = random() * Math.PI * 2;
      const y = random() * 2 - 1;
      const ring = Math.sqrt(1 - y * y);
      const reach = r * (0.72 + random() * 0.4);
      item.position.set(bx + Math.cos(theta) * ring * reach, by + y * reach, bz + Math.sin(theta) * ring * reach).multiplyScalar(height);
      item.rotation.set(random() * 3, random() * 6, random() * 3);
      const leaf = height * (0.018 + random() * 0.018);
      item.scale.set(leaf * 0.6, leaf, leaf);
      item.updateMatrix();
      mesh.current.setMatrixAt(i, item.matrix);
      mesh.current.setColorAt(i, color.setHSL(0.29 + random() * 0.05, 0.34 + random() * 0.14, 0.2 + (y + 1) * 0.07 + random() * 0.06));
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [height, leaves]);
  return (
    <group {...props}>
      <mesh castShadow position-y={height * 0.27}>
        <cylinderGeometry args={[height * 0.015, height * 0.032, height * 0.54, 10]} />
        <meshStandardMaterial color="#4a3728" roughness={1} />
      </mesh>
      {[[0, 0.72, 0, 0.2], [0.17, 0.6, 0.1, 0.14], [-0.18, 0.62, -0.05, 0.15]].map(([x, y, z, r]) => (
        <mesh key={x} castShadow position={[x * height, y * height, z * height]}>
          <sphereGeometry args={[r * height, 16, 12]} />
          <meshStandardMaterial color="#1d3a24" roughness={1} />
        </mesh>
      ))}
      <instancedMesh ref={mesh} args={[undefined, undefined, leaves]} castShadow receiveShadow>
        <circleGeometry args={[1, 6]} />
        <meshStandardMaterial roughness={0.85} side={THREE.DoubleSide} />
      </instancedMesh>
    </group>
  );
}

/** Low path light that comes on after dark. */
function PathLight(props) {
  const mood = useContext(MoodContext);
  const lamp = useRef();
  useFrame(() => {
    lamp.current.emissiveIntensity = 0.5 + mood.night * 2;
  });
  return (
    <group {...props}>
      <Box size={[0.07, 0.42, 0.07]} position={[0, 0.21, 0]} color="#1c232e" />
      <mesh position={[0, 0.46, 0]}>
        <boxGeometry args={[0.1, 0.1, 0.1]} />
        <meshStandardMaterial ref={lamp} color="#ffd98f" emissive="#ffc46b" />
      </mesh>
    </group>
  );
}

export function House() {
  return (
    <group>
      <Box size={[8.6, 0.16, 6.2]} position={[0, 0.08, 0.2]} color="#a9a59d" />

      {/* Ground floor */}
      <Box size={[7, 2.6, 4.6]} position={[0, 1.4, 0]} color="#efeae0" />
      <Box size={[7.5, 0.18, 5.2]} position={[0, 2.75, 0.05]} color="#f7f4ee" />
      <Window width={3.2} height={2.05} panes={3} position={[1.4, 1.3, 2.31]} />
      <Window width={1.3} height={1.1} panes={2} glow={0.85} position={[-2.5, 1.65, 2.31]} />
      <Box size={[1.0, 2.15, 0.1]} position={[-1.05, 1.24, 2.33]} color="#7a4a28" roughness={0.6} />
      <Box size={[0.04, 0.7, 0.06]} position={[-0.7, 1.25, 2.41]} color="#d8dde4" metalness={0.8} roughness={0.3} />
      <Box size={[1.5, 0.12, 0.7]} position={[-1.05, 0.2, 2.75]} color="#c9c4ba" />

      {/* Upper floor */}
      <Box size={[4.8, 2.3, 4.2]} position={[-0.9, 3.98, -0.1]} color="#33404f" />
      <Window width={2.7} height={1.35} panes={3} glow={0.95} position={[-1.75, 4.05, 2.01]} />
      {Array.from({ length: 11 }, (_, i) => (
        <Box key={i} size={[0.08, 2.24, 0.1]} position={[-0.12 + i * 0.15, 3.98, 2.05]} color="#b0713c" roughness={0.65} />
      ))}
      <Window width={1.5} height={1.75} panes={2} glow={0.9} position={[1.51, 3.8, -1.0]} rotation-y={Math.PI / 2} />
      <Box size={[5.4, 0.2, 4.8]} position={[-0.9, 5.23, -0.05]} color="#f7f4ee" />

      {/* Terrace railing */}
      <mesh position={[2.6, 3.24, 2.45]}>
        <boxGeometry args={[2.1, 0.75, 0.03]} />
        <meshStandardMaterial color="#bcd6ec" transparent opacity={0.28} roughness={0.05} metalness={0.3} />
      </mesh>
      <mesh position={[3.6, 3.24, 0.05]}>
        <boxGeometry args={[0.03, 0.75, 4.8]} />
        <meshStandardMaterial color="#bcd6ec" transparent opacity={0.28} roughness={0.05} metalness={0.3} />
      </mesh>
      <Box size={[2.14, 0.05, 0.06]} position={[2.6, 3.63, 2.45]} color="#d8dde4" metalness={0.7} roughness={0.3} />
      <Box size={[0.06, 0.05, 4.86]} position={[3.6, 3.63, 0.05]} color="#d8dde4" metalness={0.7} roughness={0.3} />

      {/* Rooftop array */}
      <PanelRow delay={1} position={[-0.9, 5.72, -1.15]} />
      <PanelRow delay={1.5} position={[-0.9, 5.72, 1.05]} />

      {/* Inverter and battery */}
      {/* Charcoal cladding behind the equipment, so it reads clearly against the wall */}
      <Box size={[0.06, 2.62, 1.75]} position={[3.53, 1.42, 0.75]} color="#2b3646" roughness={0.7} />
      <Box size={[0.2, 0.75, 0.6]} position={[3.63, 1.65, 0.75]} color="#fafafa" roughness={0.35} />
      <Box size={[0.03, 0.26, 0.34]} position={[3.735, 1.79, 0.75]} color="#101a28" roughness={0.25} cast={false} />
      <Box size={[0.02, 0.05, 0.2]} position={[3.75, 1.84, 0.75]} cast={false}><meshBasicMaterial color="#5fe3a1" toneMapped={false} /></Box>
      <Box size={[0.02, 0.02, 0.13]} position={[3.75, 1.75, 0.715]} cast={false}><meshBasicMaterial color="#3c8f6b" toneMapped={false} /></Box>
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} size={[0.02, 0.014, 0.4]} position={[3.732, 1.5 - i * 0.045, 0.75]} color="#aab2bd" cast={false} />
      ))}
      <Box size={[0.34, 0.8, 0.95]} position={[3.68, 0.58, 0.75]} color="#e8ecf1" roughness={0.35} />
      {/* Charge level */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={i} size={[0.02, 0.05, 0.09]} position={[3.86, 0.8, 1.01 - i * 0.13]} cast={false}>
          <meshBasicMaterial color={i < 4 ? '#35c27a' : '#94a3b3'} toneMapped={false} />
        </Box>
      ))}
      <Box size={[0.02, 0.012, 0.95]} position={[3.846, 0.66, 0.75]} color="#b7c0cb" cast={false} />

      <EnergyLine points={PANELS_TO_INVERTER} pulses={4} speed={0.09} night="rest" />
      <EnergyLine points={INVERTER_TO_BATTERY} pulses={1} speed={0.35} night="reverse" />
      <EnergyLine points={INVERTER_TO_HOUSE} pulses={2} speed={0.22} />
    </group>
  );
}

export function Garden() {
  const fade = useDisposable(() => {
    // alphaMap reads the green channel: solid lawn that dissolves into the page background
    const texture = canvasTexture(256, 256, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w / 2);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.45, '#999');
      g.addColorStop(1, '#000');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    texture.colorSpace = THREE.NoColorSpace;
    return texture;
  });
  const grass = useDisposable(() => {
    const random = seeded(42);
    const texture = canvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#48693f';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        ctx.fillStyle = `hsla(${95 + random() * 30}, 32%, ${20 + random() * 24}%, 0.5)`;
        ctx.fillRect(random() * w, random() * h, 1.4, 3 + random() * 5);
      }
    });
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    return texture;
  });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[7.4, 64]} />
        <meshStandardMaterial map={grass} roughness={1} alphaMap={fade} transparent depthWrite={false} />
      </mesh>
      {[0, 1].map((i) => (
        <Box key={i} size={[1.3, 0.06, 0.6]} position={[-1.05, 0.03, 3.8 + i * 0.75]} color="#bdb8ad" cast={false} />
      ))}
      <Box size={[1.7, 0.5, 0.5]} position={[-3.0, 0.4, 2.9]} color="#3f6b45" roughness={1} />
      {[[-1.95, 3.6], [-0.15, 3.6], [-1.95, 4.8], [-0.15, 4.8]].map(([x, z]) => (
        <PathLight key={`${x}${z}`} position={[x, 0, z]} />
      ))}
      <Tree height={3.1} position={[-4.9, 0, 1.5]} />
      <Tree height={2.5} position={[-4.7, 0, -2.4]} />
      <Tree height={2.3} position={[4.2, 0, -3.6]} />
    </group>
  );
}

/** Sunset sky used only for reflections, so glass and panels mirror something believable. */
function skyTexture() {
  const texture = canvasTexture(1024, 512, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#2c5c9e');
    sky.addColorStop(0.34, '#7fa3c9');
    sky.addColorStop(0.47, '#ffc98f');
    sky.addColorStop(0.5, '#ff9d4d');
    sky.addColorStop(0.51, '#3a3a35');
    sky.addColorStop(1, '#1d211d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const x = w * 0.58; // same direction as the key light below
    const y = h * 0.3;
    const sun = ctx.createRadialGradient(x, y, 0, x, y, w * 0.13);
    sun.addColorStop(0, '#ffffff');
    sun.addColorStop(0.2, '#fff2cf');
    sun.addColorStop(1, 'rgba(255,190,110,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
  });
  texture.mapping = THREE.EquirectangularReflectionMapping;
  return texture;
}

export function Lighting({ shadows }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const mood = useContext(MoodContext);
  const refs = useRef({});

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const sky = skyTexture();
    const target = pmrem.fromEquirectangular(sky);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      target.dispose();
      sky.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  useFrame(({ clock }) => {
    const { sun, fill, rim, porch } = refs.current;
    const day = 1 - mood.night;
    // Tiny drift, so highlights and shadows feel alive
    sun.position.x = 9 + Math.sin(clock.elapsedTime * 0.12) * 0.9;
    sun.intensity = 0.12 + 3 * day;
    fill.intensity = 0.3 + 0.35 * day;
    rim.intensity = 0.9 + 0.7 * mood.night;
    porch.intensity = 5 + 16 * mood.night;
    scene.environmentIntensity = 0.1 + 0.5 * day;
  });

  return (
    <>
      <hemisphereLight ref={(l) => (refs.current.fill = l)} args={['#8fb0e8', '#3b2b1c', 0.65]} />
      <directionalLight
        ref={(l) => (refs.current.sun = l)}
        position={[9, 7.5, 5]}
        color="#ffc98a"
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-radius={5}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-far={28}
      />
      <directionalLight ref={(l) => (refs.current.rim = l)} position={[-7, 6, -5]} color="#7fa6ff" />
      <pointLight ref={(l) => (refs.current.porch = l)} position={[1.4, 1.2, 3.6]} color="#ffb45c" distance={6} decay={2} />
    </>
  );
}
