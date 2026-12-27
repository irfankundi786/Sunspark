import React from 'react';
import { Box, PanelRow, Tree, Window, canvasTexture, useDisposable } from '../../src/components/hero/kit';

const PLASTER = '#efeae0';
const TRIM = '#f7f4ee';
const CHARCOAL = '#33404f';
const STEEL = '#8a94a3';
const CONCRETE = '#a9a59d';

const Cylinder = ({ r, r2 = r, h, color, roughness = 0.6, metalness = 0, segments = 40, ...props }) => (
  <mesh castShadow receiveShadow {...props}>
    <cylinderGeometry args={[r, r2, h, segments]} />
    <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
  </mesh>
);

/** Soil or lawn slab that gives each illustration a crisp, matching base. */
const Base = ({ size, color = '#4a6b49' }) => (
  <>
    <Box size={[size[0], 0.3, size[1]]} position={[0, -0.15, 0]} color={color} roughness={1} />
    <Box size={[size[0], 0.25, size[1]]} position={[0, -0.42, 0]} color="#6b5138" roughness={1} />
  </>
);

/** Open steel frame carrying panels, as used on local rooftops. */
function RaisedArray({ count, rows = 2, height, depth = 1.75, ...props }) {
  const width = count * 1.13;
  const tilt = 0.24;
  const span = rows * depth;
  return (
    <group {...props}>
      {[-width / 2 + 0.15, 0, width / 2 - 0.15].map((x) =>
        [-1, 1].map((side) => {
          const z = side * (span / 2 - 0.35);
          const h = height - Math.sin(tilt) * z;
          return <Box key={`${x}${side}`} size={[0.09, h, 0.09]} position={[x, h / 2, z]} color={STEEL} metalness={0.5} roughness={0.4} />;
        })
      )}
      <group position-y={height} rotation-x={tilt}>
        {[-1, 1].map((side) => (
          <Box key={side} size={[width, 0.08, 0.08]} position={[0, 0, side * (span / 2 - 0.35)]} color={STEEL} metalness={0.5} roughness={0.4} />
        ))}
        {Array.from({ length: rows }, (_, i) => (
          <PanelRow key={i} count={count} tilt={0} legs={0.02} position={[0, 0.08, (i - (rows - 1) / 2) * depth]} />
        ))}
      </group>
    </group>
  );
}

function Residential() {
  return (
    <group>
      <Base size={[10.4, 8]} />
      <Box size={[10.4, 0.05, 1.7]} position={[0, 0.02, 3.1]} color="#bdb8ad" />
      <Box size={[6.4, 3, 4.6]} position={[-0.9, 1.5, -0.7]} color={PLASTER} />
      <Box size={[6.9, 0.18, 5.1]} position={[-0.9, 3.05, -0.65]} color={TRIM} />
      <Box size={[6.4, 0.5, 0.12]} position={[-0.9, 3.36, 1.55]} color={PLASTER} />
      <Box size={[0.12, 0.5, 4.6]} position={[2.24, 3.36, -0.7]} color={PLASTER} />
      <Box size={[1.9, 3, 0.35]} position={[-2.9, 1.5, 1.72]} color={CHARCOAL} />
      <Window width={1.2} height={1.5} panes={2} position={[-2.9, 1.7, 1.91]} />
      <Box size={[1.05, 2.2, 0.1]} position={[-1.05, 1.1, 1.65]} color="#7a4a28" roughness={0.6} />
      <Window width={2} height={1.5} panes={3} position={[1, 1.6, 1.62]} />
      <Window width={1.6} height={1.2} panes={2} glow={0.85} position={[2.32, 1.7, -0.9]} rotation-y={Math.PI / 2} />
      <Box size={[1.7, 0.1, 1.1]} position={[-1.05, 2.5, 2]} color={CHARCOAL} />
      <Box size={[0.2, 0.62, 0.5]} position={[2.42, 1.7, 0.75]} color="#fafafa" roughness={0.35} />
      <Box size={[0.03, 0.05, 0.3]} position={[2.53, 1.55, 0.75]} color="#35c27a" />
      <RaisedArray count={5} height={1.75} position={[-0.9, 3.1, -0.75]} />
      <Box size={[2.2, 0.45, 0.45]} position={[1.1, 0.22, 2]} color="#3f6b45" roughness={1} />
      <Tree height={2.9} position={[3.9, 0, -2.3]} />
      <Tree height={2.2} position={[4.2, 0, 1.1]} />
    </group>
  );
}

function Commercial() {
  return (
    <group>
      <Base size={[13, 9]} color="#8d8f92" />
      <Box size={[11, 3.6, 6]} position={[-0.3, 1.8, -0.9]} color="#dfe4ea" />
      <Box size={[4.6, 4.4, 2.2]} position={[-3.3, 2.2, 1.25]} color={CHARCOAL} />
      <Window width={3.8} height={1.4} panes={4} position={[-3.3, 1.05, 2.37]} />
      <Window width={3.8} height={1.4} panes={4} glow={0.8} position={[-3.3, 3.2, 2.37]} />
      <Box size={[4.4, 0.12, 1]} position={[-3.3, 2.1, 2.7]} color="#ffc42e" />
      {[0.7, 3.4].map((x) => (
        <group key={x} position={[x, 0, 2.12]}>
          <Box size={[2.2, 2.5, 0.08]} position={[0, 1.25, 0]} color="#5d6f88" metalness={0.3} roughness={0.5} />
          {Array.from({ length: 8 }, (_, i) => (
            <Box key={i} size={[2.2, 0.03, 0.06]} position={[0, 0.25 + i * 0.3, 0.05]} color="#4a5a70" />
          ))}
          <Box size={[2.5, 0.1, 0.7]} position={[0, 2.7, 0.35]} color="#ffc42e" />
        </group>
      ))}
      <Window width={3} height={0.9} panes={4} glow={0.85} position={[5.21, 2.4, -1.4]} rotation-y={Math.PI / 2} />
      <Box size={[0.22, 0.8, 0.6]} position={[5.31, 1.5, 0.9]} color="#fafafa" roughness={0.35} />
      <Box size={[0.22, 0.8, 0.6]} position={[5.31, 1.5, 0.1]} color="#fafafa" roughness={0.35} />
      <Box size={[11.3, 0.16, 6.3]} position={[-0.3, 3.66, -0.9]} color={TRIM} />
      <PanelRow count={9} position={[-0.3, 4.12, -2.9]} />
      <PanelRow count={9} position={[-0.3, 4.12, -0.75]} />
      <PanelRow count={5} position={[2.1, 4.12, 1.2]} />
      {[-5, -2.6].map((x) => (
        <Box key={x} size={[1.2, 0.05, 0.08]} position={[x, 0.03, 3.8]} color="#ffffff" cast={false} />
      ))}
      <Tree height={2.2} position={[-5.8, 0, 3.4]} />
    </group>
  );
}

const Water = (props) => (
  <mesh receiveShadow {...props}>
    <boxGeometry args={props.size} />
    <meshStandardMaterial color="#4fb3e6" emissive="#1c6fa8" emissiveIntensity={0.45} roughness={0.08} metalness={0.2} />
  </mesh>
);

function Tubewell() {
  return (
    <group>
      <Base size={[13, 9.4]} color="#7a5b3d" />
      {/* Crop rows beside an irrigation channel */}
      {Array.from({ length: 7 }, (_, r) => (
        <group key={r} position={[0, 0, 0.35 + r * 0.62]}>
          <Box size={[6.4, 0.14, 0.34]} position={[-3.1, 0.07, 0]} color="#6a4d33" roughness={1} />
          {Array.from({ length: 16 }, (_, i) => (
            <mesh key={i} castShadow position={[-6.1 + i * 0.4, 0.33, ((i * 7 + r * 3) % 5) * 0.015]} rotation-y={i * 1.7 + r}>
              <coneGeometry args={[0.17, 0.5, 5]} />
              <meshStandardMaterial color={(i + r) % 3 ? '#5f9a4a' : '#79b356'} roughness={1} flatShading />
            </mesh>
          ))}
        </group>
      ))}
      <Water size={[0.5, 0.06, 4.6]} position={[0.55, 0.03, 2.3]} />
      {[0.22, 0.88].map((x) => (
        <Box key={x} size={[0.14, 0.2, 4.6]} position={[x, 0.1, 2.3]} color={CONCRETE} />
      ))}
      {/* Tank */}
      {[[3, 0.75, 3.5, 3.6, 0.2], [3, 0.75, 0.5, 3.6, 0.2]].map(([x, y, z, w, d]) => (
        <Box key={z} size={[w, 1.1, d]} position={[x, y - 0.2, z]} color="#c9c4ba" />
      ))}
      {[1.3, 4.7].map((x) => (
        <Box key={x} size={[0.2, 1.1, 3.2]} position={[x, 0.55, 2]} color="#c9c4ba" />
      ))}
      <Water size={[3.3, 0.1, 2.9]} position={[3, 0.85, 2]} />
      {/* Borehole, delivery pipe and falling water */}
      <Cylinder r={0.34} h={0.5} color={CONCRETE} position={[3, 0.25, -0.7]} />
      <Cylinder r={0.17} h={1.7} color="#2c6db3" metalness={0.3} position={[3, 1.1, -0.7]} />
      <Cylinder r={0.24} h={0.12} color="#1d4d82" metalness={0.3} position={[3, 1.45, -0.7]} />
      <mesh castShadow position={[3, 1.95, -0.7]}>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshStandardMaterial color="#2c6db3" roughness={0.5} metalness={0.3} />
      </mesh>
      <Cylinder r={0.17} h={1.7} color="#2c6db3" metalness={0.3} position={[3, 1.95, 0.15]} rotation-x={Math.PI / 2} />
      <Cylinder r={0.21} h={0.1} color="#1d4d82" metalness={0.3} position={[3, 1.95, 1]} rotation-x={Math.PI / 2} />
      {Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        return (
          <mesh key={i} position={[3, 1.95 - t * t * 1.05, 1.02 + t * 0.55]} scale={[1, 1.3, 1]}>
            <sphereGeometry args={[0.145 + t * 0.03, 16, 16]} />
            <meshStandardMaterial color="#a9dcf7" emissive="#4fb3e6" emissiveIntensity={0.35} roughness={0.1} />
          </mesh>
        );
      })}
      <mesh position={[3, 0.91, 1.6]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.32, 0.4, 40]} />
        <meshBasicMaterial color="#d8f1ff" transparent opacity={0.7} />
      </mesh>
      <RaisedArray count={6} height={2.1} position={[-2.6, 0, -2.4]} />
      {/* Controller */}
      <Box size={[0.08, 1.4, 0.08]} position={[1.6, 0.7, -1.3]} color={STEEL} metalness={0.5} />
      <Box size={[0.6, 0.75, 0.24]} position={[1.6, 1.5, -1.2]} color="#fafafa" roughness={0.35} />
      <Box size={[0.32, 0.18, 0.02]} position={[1.6, 1.62, -1.07]} color="#35c27a" cast={false} />
      <Tree height={3.1} position={[5.3, 0, -3]} />
    </group>
  );
}

function Sack(props) {
  return (
    <group {...props}>
      <mesh castShadow position-y={0.42} scale={[0.36, 0.44, 0.27]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#e2cfa4" roughness={1} />
      </mesh>
      <mesh castShadow position-y={0.9}>
        <coneGeometry args={[0.13, 0.2, 10]} />
        <meshStandardMaterial color="#d3bd8c" roughness={1} />
      </mesh>
      <Box size={[0.24, 0.05, 0.24]} position={[0, 0.82, 0]} color="#c8413a" />
    </group>
  );
}

function Chaki() {
  const stone = useDisposable(() =>
    canvasTexture(512, 512, (ctx, w) => {
      ctx.fillStyle = '#bdb6aa';
      ctx.fillRect(0, 0, w, w);
      ctx.strokeStyle = '#8f887c';
      ctx.lineWidth = 7;
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(a) * 60, w / 2 + Math.sin(a) * 60);
        ctx.lineTo(w / 2 + Math.cos(a + 0.35) * 250, w / 2 + Math.sin(a + 0.35) * 250);
        ctx.stroke();
      }
    })
  );
  return (
    <group>
      <Base size={[10, 8]} color="#8f8064" />
      <Box size={[7.6, 0.14, 5.6]} position={[0, 0.07, -0.4]} color="#c9c4ba" />
      {/* Mill room, open at the front */}
      <Box size={[7.2, 3.5, 0.2]} position={[0, 1.85, -2.9]} color={PLASTER} />
      <Box size={[0.2, 3.5, 4.4]} position={[-3.5, 1.85, -0.8]} color={PLASTER} />
      <Box size={[0.2, 3.5, 1.3]} position={[3.5, 1.85, -2.3]} color={PLASTER} />
      <Box size={[0.26, 3.5, 0.26]} position={[3.45, 1.85, 1.3]} color={CHARCOAL} />
      <Box size={[0.26, 3.5, 0.26]} position={[-3.45, 1.85, 1.4]} color={CHARCOAL} />
      <Box size={[7.7, 0.2, 4.9]} position={[0, 3.68, -0.75]} color={TRIM} />
      <Box size={[7.7, 0.4, 0.12]} position={[0, 3.5, 1.7]} color="#ffc42e" />
      <pointLight position={[0.4, 3, 0.8]} color="#ffd9a0" intensity={26} distance={9} decay={2} />
      <PanelRow count={6} position={[0, 4.15, -1.95]} />
      <PanelRow count={6} position={[0, 4.15, 0.2]} />
      {/* Grinding stones with hopper */}
      <group position={[-1.2, 0.14, -0.2]}>
        <Box size={[2.3, 0.75, 2.1]} position={[0, 0.38, 0]} color="#8a5a33" roughness={0.8} />
        <Cylinder r={1} h={0.36} color="#a29b8f" roughness={0.95} position={[0, 0.94, 0]} />
        <Cylinder r={1} h={0.36} color="#c4bdb1" roughness={0.95} position={[0, 1.34, 0]} />
        <mesh position={[0, 1.525, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[1, 48]} />
          <meshStandardMaterial map={stone} roughness={0.95} />
        </mesh>
        <Cylinder r={1.02} h={0.06} color="#5f666f" metalness={0.6} position={[0, 1.34, 0]} />
        <mesh castShadow position={[0, 2.25, 0]} rotation-y={Math.PI / 4}>
          <cylinderGeometry args={[0.85, 0.16, 0.95, 4, 1, true]} />
          <meshStandardMaterial color="#ffc42e" roughness={0.45} metalness={0.2} side={2} />
        </mesh>
        <mesh position={[0, 2.6, 0]} rotation-y={Math.PI / 4}>
          <cylinderGeometry args={[0.76, 0.6, 0.08, 4]} />
          <meshStandardMaterial color="#d7a03e" roughness={1} />
        </mesh>
        <Box size={[0.4, 0.1, 0.6]} position={[0, 0.72, 1.2]} rotation-x={0.5} color="#5f666f" metalness={0.5} />
        <mesh castShadow position={[0, 0.2, 1.55]}>
          <coneGeometry args={[0.5, 0.42, 28]} />
          <meshStandardMaterial color="#f6ecd6" roughness={1} />
        </mesh>
      </group>
      {/* Electric motor and belt */}
      <group position={[1.15, 0.14, -0.5]}>
        <Box size={[1.2, 0.3, 0.8]} position={[0, 0.15, 0]} color={CHARCOAL} />
        <Cylinder r={0.38} h={1.0} color="#2c6db3" metalness={0.3} position={[0.05, 0.68, 0]} rotation-z={Math.PI / 2} />
        <Cylinder r={0.26} h={0.14} color="#1c232e" position={[-0.55, 0.68, 0]} rotation-z={Math.PI / 2} />
        <Box size={[0.9, 0.05, 0.16]} position={[-0.95, 0.82, 0]} color="#1c232e" />
      </group>
      <Box size={[0.6, 0.85, 0.2]} position={[1.7, 2.1, -2.7]} color="#fafafa" roughness={0.35} />
      <Box size={[0.32, 0.18, 0.02]} position={[1.7, 2.25, -2.58]} color="#35c27a" cast={false} />
      <Sack position={[2.3, 0.14, 0.7]} />
      <Sack position={[2.95, 0.14, 0.45]} rotation-y={0.4} />
      <Sack position={[2.6, 0.14, 1.25]} rotation-y={-0.3} />
      <Tree height={2.6} position={[4.3, 0, -2.9]} />
    </group>
  );
}

const PanelObject = () => (
  <group>
    <PanelRow count={2} tilt={0.75} legs={0.02} position={[0, 1.15, 0]} />
    {[-0.8, 0.8].map((x) => (
      <group key={x}>
        <Box size={[0.08, 1.75, 0.08]} position={[x, 0.87, -0.5]} color={STEEL} metalness={0.5} roughness={0.4} />
        <Box size={[0.08, 0.6, 0.08]} position={[x, 0.3, 0.5]} color={STEEL} metalness={0.5} roughness={0.4} />
        <Box size={[0.08, 0.08, 1.4]} position={[x, 0.04, 0]} color={STEEL} metalness={0.5} roughness={0.4} />
      </group>
    ))}
  </group>
);

const InverterObject = () => (
  <group>
    <Box size={[1.5, 2, 0.5]} position={[0, 1.2, 0]} color="#fafafa" roughness={0.3} />
    <Box size={[1.5, 0.25, 0.44]} position={[0, 0.1, 0]} color="#d5dbe3" roughness={0.4} />
    <Cylinder r={0.42} h={0.04} color="#0c1a2c" roughness={0.2} position={[0, 1.6, 0.26]} rotation-x={Math.PI / 2} />
    <Box size={[0.4, 0.2, 0.02]} position={[0, 1.62, 0.29]} color="#35c27a" cast={false} />
    <Box size={[0.8, 0.05, 0.02]} position={[0, 0.75, 0.26]} color="#ffc42e" cast={false} />
  </group>
);

const BatteryObject = () => (
  <group>
    <Box size={[1.9, 1.6, 0.7]} position={[0, 0.9, 0]} color="#f2f4f7" roughness={0.3} />
    <Box size={[1.7, 0.12, 0.6]} position={[0, 0.05, 0]} color={CHARCOAL} />
    <Box size={[1.9, 0.05, 0.02]} position={[0, 0.55, 0.36]} color="#ffc42e" cast={false} />
    {[0, 1, 2, 3].map((i) => (
      <Box key={i} size={[0.2, 0.34, 0.02]} position={[-0.42 + i * 0.28, 1.2, 0.36]} color={i < 3 ? '#35c27a' : '#c5ced9'} cast={false} />
    ))}
  </group>
);

const HomeObject = () => (
  <group>
    <Box size={[3, 1.6, 2.4]} position={[0, 0.8, 0]} color={PLASTER} />
    <Box size={[3.3, 0.14, 2.7]} position={[0, 1.67, 0]} color={TRIM} />
    <Box size={[1.7, 1.1, 1.9]} position={[-0.5, 2.28, -0.1]} color={CHARCOAL} />
    <Box size={[2, 0.12, 2.2]} position={[-0.5, 2.88, -0.1]} color={TRIM} />
    <Window width={1.2} height={1} panes={2} position={[0.65, 0.85, 1.21]} />
    <Window width={1.1} height={0.6} panes={2} position={[-0.5, 2.25, 0.86]} />
    <Box size={[0.6, 1.2, 0.08]} position={[-0.75, 0.6, 1.22]} color="#7a4a28" />
    <Window width={1} height={0.7} panes={2} position={[1.51, 0.95, 0]} rotation-y={Math.PI / 2} />
  </group>
);

function Strut({ from, to, thickness = 0.06 }) {
  const d = to.map((v, i) => v - from[i]);
  const length = Math.hypot(...d);
  const yaw = Math.atan2(d[0], d[2]);
  const pitch = Math.acos(d[1] / length);
  return (
    <group position={from.map((v, i) => v + d[i] / 2)} rotation={[pitch, yaw, 0, 'YXZ']}>
      <Box size={[thickness, length, thickness]} color="#b4bfcd" metalness={0.5} roughness={0.4} />
    </group>
  );
}

function GridObject() {
  const width = (y) => 0.75 * (1 - y / 4.4) + 0.08;
  const levels = [0, 1.1, 2, 2.75, 3.5];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const at = ([x, z], y) => [x * width(y), y, z * width(y)];
  return (
    <group>
      {corners.map((c, i) => (
        <group key={i}>
          <Strut from={at(c, 0)} to={at(c, 3.8)} thickness={0.08} />
          {levels.slice(0, -1).map((y, l) => (
            <group key={y}>
              <Strut from={at(c, y)} to={at(corners[(i + 1) % 4], levels[l + 1])} thickness={0.045} />
              <Strut from={at(corners[(i + 1) % 4], y)} to={at(c, levels[l + 1])} thickness={0.045} />
            </group>
          ))}
        </group>
      ))}
      {[2.75, 3.5].map((y) => (
        <group key={y}>
          <Box size={[2.5, 0.09, 0.14]} position={[0, y, 0]} color="#b4bfcd" metalness={0.5} roughness={0.4} />
          {[-1.15, 1.15].map((x) => (
            <Cylinder key={x} r={0.08} h={0.3} color="#ffc42e" position={[x, y - 0.18, 0]} />
          ))}
        </group>
      ))}
    </group>
  );
}

const square = { size: [840, 840], fov: 26 };
export const SCENES = {
  residential: { Scene: Residential, camera: [10.5, 9, 13], target: [0, 1.5, 0], fov: 37 },
  commercial: { Scene: Commercial, camera: [12, 10.5, 15], target: [0, 1.3, 0], fov: 37 },
  tubewell: { Scene: Tubewell, camera: [10.5, 10, 14.5], target: [0, 0.6, 0.2], fov: 38 },
  chaki: { Scene: Chaki, camera: [7, 7.2, 14], target: [0, 1.6, 0], fov: 37 },
  panel: { Scene: PanelObject, camera: [4, 3.6, 6], target: [0, 0.95, 0], ...square },
  inverter: { Scene: InverterObject, camera: [3.6, 2.8, 6], target: [0, 1.05, 0], ...square },
  battery: { Scene: BatteryObject, camera: [3.6, 2.8, 6], target: [0, 0.85, 0], ...square },
  home: { Scene: HomeObject, camera: [6, 5, 8.6], target: [0, 1.35, 0], ...square },
  grid: { Scene: GridObject, camera: [5, 4, 9.4], target: [0, 1.95, 0], ...square, fov: 30 },
};
