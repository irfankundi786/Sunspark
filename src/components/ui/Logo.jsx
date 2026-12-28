import React from 'react';

// Vector redraw of the original logo (originals/brand/logo-original.png):
// rising sun, blue solar panels and a house roof. The house follows the text colour.
const RAYS = [
  'M18.57 15.84L13.3 14.8L18.57 13.76Z',
  'M18.77 12.72L15.78 10.36L19.57 10.81Z',
  'M20.16 9.92L17.17 5.47L21.62 8.46Z',
  'M22.51 7.87L22.06 4.08L24.42 7.07Z',
  'M25.46 6.87L26.5 1.6L27.54 6.87Z',
  'M28.58 7.07L30.94 4.08L30.49 7.87Z',
  'M31.38 8.46L35.83 5.47L32.84 9.92Z',
  'M33.43 10.81L37.22 10.36L34.23 12.72Z',
  'M34.43 13.76L39.7 14.8L34.43 15.84Z',
];
const SUN = 'M20.3 14.8a6.2 6.2 0 0 1 12.4 0Z';
const PANEL_ROWS = [
  ['#5cb8f2', 'M17 17L22.48 17L18.04 24.21L12.56 24.21ZM24.19 17L28.81 17L24.37 24.21L19.75 24.21ZM30.52 17L36 17L31.56 24.21L26.08 24.21Z'],
  ['#3d8fe0', 'M11.17 26.46L16.65 26.46L12.9 32.54L7.43 32.54ZM18.36 26.46L22.99 26.46L19.24 32.54L14.61 32.54ZM24.7 26.46L30.17 26.46L26.43 32.54L20.95 32.54Z'],
  ['#2c68c6', 'M6.04 34.79L11.52 34.79L7.08 42L1.6 42ZM13.23 34.79L17.85 34.79L13.41 42L8.79 42ZM19.56 34.79L25.04 34.79L20.6 42L15.12 42Z'],
];
const HOUSE = 'M24 42L42 12.5L62.4 42H55.6L42 21.8L30.6 42ZM38 30.5h3.5v3.5h-3.5ZM42.5 30.5h3.5v3.5h-3.5ZM38 35h3.5v3.5h-3.5ZM42.5 35h3.5v3.5h-3.5Z';

export const LogoMark = (props) => (
  <svg viewBox="0 0 64 44" aria-hidden="true" {...props}>
    <path fill="#ffab1a" d={SUN} />
    {/* Light travels across the rays, then down the panels */}
    {RAYS.map((d, i) => <path key={d} fill="#ffab1a" d={d} className="logo-light" style={{ animationDelay: `${i * 0.12}s` }} />)}
    {PANEL_ROWS.map(([fill, d], i) => <path key={fill} fill={fill} d={d} className="logo-light" style={{ animationDelay: `${1.1 + i * 0.18}s` }} />)}
    <path fill="currentColor" d={HOUSE} />
  </svg>
);

export const Logo = ({ large = false }) => (
  <span dir="ltr" lang="en" className="inline-flex items-center gap-3">
    <LogoMark className={large ? 'w-18 h-auto' : 'w-13 sm:w-15 h-auto'} />
    <span className="flex flex-col font-display leading-none">
      <span className={`font-extrabold tracking-tight ${large ? 'text-3xl' : 'text-[1.4rem] sm:text-[1.6rem]'}`}>SunSpark</span>
      <span className={`font-semibold mt-1 opacity-85 ${large ? 'text-base' : 'text-[0.82rem] sm:text-[0.95rem]'}`}>Solar Solution</span>
    </span>
  </span>
);
