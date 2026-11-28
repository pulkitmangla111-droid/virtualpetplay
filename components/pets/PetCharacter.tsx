'use client';

import { type PetAppearance, type Species } from '@/lib/types';

// --- color helpers ---
function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => parseInt(c + c, 16)) : [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return [v[0], v[1], v[2]];
}
function rgbToHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
}
export function shade(hex: string, amt: number) {
  const [r, g, b] = hexToRgb(hex);
  const f = 1 + amt;
  return rgbToHex(r * f, g * f, b * f);
}
export function mix(hex: string, target: string, t: number) {
  const [r1, g1, b1] = hexToRgb(hex);
  const [r2, g2, b2] = hexToRgb(target);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

interface Props {
  appearance: PetAppearance;
  species: Species;
  size?: number;
  className?: string;
  mood?: 'happy' | 'idle' | 'sleepy';
}

const STROKE_DARK = '#4A3728';

export default function PetCharacter({ appearance: a, species, size = 240, className, mood = 'idle' }: Props) {
  const uid = `${a.bodyColor}${a.pattern}${a.accessory}${species}`.replace(/[^a-zA-Z0-9]/g, '');
  const body = a.style === 'realistic' ? mix(a.bodyColor, '#B8A89A', 0.25) : a.bodyColor;
  const bodyDark = shade(body, -0.18);
  const outline = a.style === 'game3d' ? STROKE_DARK : shade(body, -0.45);
  const strokeWidth = a.style === 'game3d' ? 3 : a.style === 'cartoon' || a.style === 'anime' ? 2 : 1.2;

  const hasLegs = species !== 'fish';
  const isAquatic = species === 'fish';
  const isBird = species === 'bird';
  const isTurtle = species === 'turtle';
  const isSmallPet = species === 'hamster' || species === 'guinea_pig';

  const eyeR = a.style === 'anime' ? 11 : a.style === 'cartoon' ? 9 : 7;
  const closedEyes = mood === 'sleepy';

  // pattern renderer inside body clip
  const renderPattern = () => {
    const pc = a.patternColor;
    switch (a.pattern) {
      case 'spots':
        return (
          <g clipPath={`url(#bodyClip-${uid})`}>
            <circle cx={85} cy={170} r={16} fill={pc} opacity={0.85} />
            <circle cx={135} cy={185} r={12} fill={pc} opacity={0.85} />
            <circle cx={160} cy={160} r={9} fill={pc} opacity={0.85} />
            <circle cx={100} cy={200} r={8} fill={pc} opacity={0.85} />
          </g>
        );
      case 'patches':
        return (
          <g clipPath={`url(#bodyClip-${uid})`}>
            <ellipse cx={95} cy={175} rx={30} ry={22} fill={pc} opacity={0.8} />
            <ellipse cx={150} cy={160} rx={22} ry={18} fill={pc} opacity={0.8} />
          </g>
        );
      case 'stripes':
        return (
          <g clipPath={`url(#bodyClip-${uid})`} stroke={pc} strokeWidth={7} opacity={0.75}>
            <line x1={88} y1={140} x2={80} y2={220} />
            <line x1={112} y1={135} x2={106} y2={225} />
            <line x1={136} y1={135} x2={132} y2={225} />
            <line x1={160} y1={140} x2={158} y2={215} />
          </g>
        );
      case 'tuxedo':
        return (
          <g clipPath={`url(#bodyClip-${uid})`}>
            <ellipse cx={120} cy={205} rx={42} ry={30} fill={a.secondaryColor} />
          </g>
        );
      case 'mask':
        return (
          <g clipPath={`url(#headClip-${uid})`}>
            <ellipse cx={120} cy={86} rx={46} ry={26} fill={pc} opacity={0.85} />
          </g>
        );
      default:
        return null;
    }
  };

  const renderMarking = () => {
    switch (a.marking) {
      case 'blaze':
        return <ellipse cx={120} cy={62} rx={7} ry={18} fill={a.secondaryColor} opacity={0.95} />;
      case 'eyepatch':
        return <circle cx={100} cy={88} r={14} fill={a.patternColor} opacity={0.9} />;
      case 'socks':
        return (
          <g fill={a.secondaryColor}>
            <ellipse cx={95} cy={222} rx={10} ry={7} />
            <ellipse cx={145} cy={222} rx={10} ry={7} />
          </g>
        );
      case 'heart':
        return (
          <g clipPath={`url(#bodyClip-${uid})`}>
            <path d="M120 190 c-4-8-16-8-16 1 c0 7 10 12 16 17 c6-5 16-10 16-17 c0-9-12-9-16-1z" fill={a.secondaryColor} opacity={0.9} />
          </g>
        );
      default:
        return null;
    }
  };

  const renderEars = () => {
    const earFill = body;
    const inner = mix(body, '#E88', 0.45);
    if (isAquatic || isTurtle) return null;
    if (species === 'rabbit') {
      const len = 62;
      return (
        <g>
          <ellipse cx={103} cy={38} rx={9} ry={len / 2} fill={earFill} stroke={outline} strokeWidth={strokeWidth} transform="rotate(-8 103 38)" />
          <ellipse cx={137} cy={38} rx={9} ry={len / 2} fill={earFill} stroke={outline} strokeWidth={strokeWidth} transform="rotate(8 137 38)" />
          <ellipse cx={103} cy={44} rx={4} ry={len / 2 - 8} fill={inner} transform="rotate(-8 103 44)" />
          <ellipse cx={137} cy={44} rx={4} ry={len / 2 - 8} fill={inner} transform="rotate(8 137 44)" />
        </g>
      );
    }
    if (species === 'cat' || a.earStyle === 'pointed') {
      return (
        <g>
          <path d={`M88 55 L82 ${a.earStyle === 'tufted' ? 14 : 22} L106 44 Z`} fill={earFill} stroke={outline} strokeWidth={strokeWidth} strokeLinejoin="round" />
          <path d={`M152 55 L158 ${a.earStyle === 'tufted' ? 14 : 22} L134 44 Z`} fill={earFill} stroke={outline} strokeWidth={strokeWidth} strokeLinejoin="round" />
          <path d="M90 52 L87 30 L100 46 Z" fill={inner} />
          <path d="M150 52 L153 30 L140 46 Z" fill={inner} />
        </g>
      );
    }
    if (a.earStyle === 'floppy') {
      return (
        <g>
          <ellipse cx={85} cy={62} rx={12} ry={26} fill={earFill} stroke={outline} strokeWidth={strokeWidth} transform="rotate(14 85 62)" />
          <ellipse cx={155} cy={62} rx={12} ry={26} fill={earFill} stroke={outline} strokeWidth={strokeWidth} transform="rotate(-14 155 62)" />
        </g>
      );
    }
    if (a.earStyle === 'round') {
      return (
        <g>
          <circle cx={92} cy={48} r={13} fill={earFill} stroke={outline} strokeWidth={strokeWidth} />
          <circle cx={148} cy={48} r={13} fill={earFill} stroke={outline} strokeWidth={strokeWidth} />
          <circle cx={92} cy={50} r={6} fill={inner} />
          <circle cx={148} cy={50} r={6} fill={inner} />
        </g>
      );
    }
    // tufted (default small)
    return (
      <g>
        <path d="M92 52 L88 30 L104 46 Z" fill={earFill} stroke={outline} strokeWidth={strokeWidth} strokeLinejoin="round" />
        <path d="M148 52 L152 30 L136 46 Z" fill={earFill} stroke={outline} strokeWidth={strokeWidth} strokeLinejoin="round" />
      </g>
    );
  };

  const renderTail = () => {
    if (isAquatic) {
      return (
        <g stroke={outline} strokeWidth={strokeWidth}>
          <path d="M78 190 Q50 170 42 150 Q62 158 72 152 Q58 168 82 182 Z" fill={mix(body, a.secondaryColor, 0.4)} />
        </g>
      );
    }
    if (isTurtle || species === 'bird') return null;
    if (species === 'rabbit') {
      return <circle cx={72} cy={208} r={11} fill={a.secondaryColor} stroke={outline} strokeWidth={strokeWidth} />;
    }
    if (a.tailStyle === 'curly') {
      return <path d="M74 200 Q40 195 48 168 Q56 150 70 162 Q58 168 60 182 Q62 194 78 192" fill="none" stroke={outline} strokeWidth={8} strokeLinecap="round" />;
    }
    if (a.tailStyle === 'short') {
      return <ellipse cx={74} cy={202} rx={12} ry={9} fill={body} stroke={outline} strokeWidth={strokeWidth} />;
    }
    if (a.tailStyle === 'long') {
      return <path d="M76 205 Q42 210 44 175" fill="none" stroke={bodyDark} strokeWidth={9} strokeLinecap="round" />;
    }
    // fluffy
    return <path d="M76 202 Q42 198 50 165 Q62 175 60 190 Q70 186 76 190 Z" fill={body} stroke={outline} strokeWidth={strokeWidth} strokeLinejoin="round" />;
  };

  const renderSpeciesBits = () => {
    if (isAquatic) {
      return (
        <g>
          <path d="M150 180 Q185 165 195 185 Q178 190 172 200 Q160 195 150 192 Z" fill={mix(body, a.secondaryColor, 0.5)} stroke={outline} strokeWidth={strokeWidth} />
          <ellipse cx={120} cy={185} rx={20} ry={12} fill={mix(body, a.secondaryColor, 0.5)} stroke={outline} strokeWidth={strokeWidth} />
          <circle cx={150} cy={70} r={5} fill="none" stroke={mix(body, '#fff', 0.5)} strokeWidth={2} />
          <circle cx={162} cy={50} r={3} fill="none" stroke={mix(body, '#fff', 0.5)} strokeWidth={2} />
        </g>
      );
    }
    if (isBird) {
      return (
        <g>
          <path d="M120 95 L108 110 L132 110 Z" fill="#F2A93B" stroke={outline} strokeWidth={strokeWidth} strokeLinejoin="round" />
          <ellipse cx={165} cy={185} rx={26} ry={38} fill={mix(body, a.secondaryColor, 0.35)} stroke={outline} strokeWidth={strokeWidth} />
          <path d="M100 130 Q70 150 82 190" fill="none" stroke={bodyDark} strokeWidth={6} strokeLinecap="round" />
          <line x1={110} y1={228} x2={110} y2={244} stroke={outline} strokeWidth={4} strokeLinecap="round" />
          <line x1={130} y1={228} x2={130} y2={244} stroke={outline} strokeWidth={4} strokeLinecap="round" />
          <path d="M110 246 l-6 6 m6-6 l6 6" stroke="#F2A93B" strokeWidth={3} strokeLinecap="round" />
          <path d="M120 44 l-4-14 m10 14 l0-16 m6 16 l4-14" stroke={bodyDark} strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    }
    if (isTurtle) {
      return (
        <g>
          <path d="M60 150 A62 55 0 0 1 180 150 Z" fill={shade(a.secondaryColor, -0.1)} stroke={outline} strokeWidth={strokeWidth} />
          <circle cx={100} cy={115} r={12} fill={shade(a.secondaryColor, -0.3)} opacity={0.6} />
          <circle cx={140} cy={115} r={12} fill={shade(a.secondaryColor, -0.3)} opacity={0.6} />
          <circle cx={120} cy={90} r={12} fill={shade(a.secondaryColor, -0.3)} opacity={0.6} />
        </g>
      );
    }
    if (species === 'cat') {
      return (
        <g stroke={mix(body, '#000', 0.4)} strokeWidth={1.5} opacity={0.7}>
          <line x1={100} y1={104} x2={70} y2={98} />
          <line x1={100} y1={110} x2={68} y2={112} />
          <line x1={140} y1={104} x2={170} y2={98} />
          <line x1={140} y1={110} x2={172} y2={112} />
        </g>
      );
    }
    if (isSmallPet) {
      return (
        <ellipse cx={120} cy={195} rx={28} ry={20} fill={mix(body, '#fff', 0.5)} opacity={0.8} />
      );
    }
    return null;
  };

  const renderAccessory = () => {
    const c = a.accessoryColor;
    switch (a.accessory) {
      case 'collar':
        return (
          <g>
            <path d="M88 122 Q120 138 152 122" fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" />
            <circle cx={120} cy={134} r={4} fill={shade(c, 0.3)} />
          </g>
        );
      case 'hat':
        return (
          <g stroke={shade(c, -0.3)} strokeWidth={1.5}>
            <ellipse cx={120} cy={30} rx={34} ry={8} fill={c} />
            <rect x={102} y={6} width={36} height={26} rx={4} fill={c} />
          </g>
        );
      case 'bow':
        return (
          <g stroke={shade(c, -0.35)} strokeWidth={1.5}>
            <path d="M132 40 L112 30 L114 50 Z" fill={c} />
            <path d="M132 40 L152 30 L150 50 Z" fill={c} />
            <circle cx={132} cy={40} r={5} fill={shade(c, 0.25)} />
          </g>
        );
      case 'glasses':
        return (
          <g stroke="#333" strokeWidth={3} fill="none">
            <circle cx={100} cy={88} r={14} fill={mix('#333333', '#fff', 0.85)} fillOpacity={0.55} />
            <circle cx={140} cy={88} r={14} fill={mix('#333333', '#fff', 0.85)} fillOpacity={0.55} />
            <line x1={114} y1={88} x2={126} y2={88} />
          </g>
        );
      case 'bandana':
        return (
          <g>
            <path d="M86 120 Q120 140 154 120 L148 136 Q120 152 92 136 Z" fill={c} stroke={shade(c, -0.3)} strokeWidth={1.5} />
          </g>
        );
      case 'nameTag':
        return (
          <g>
            <path d="M88 122 Q120 138 152 122" fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" />
            <circle cx={120} cy={132} r={9} fill="#F6C445" stroke="#C89B2A" strokeWidth={2} />
          </g>
        );
      case 'cape':
        return (
          <g>
            <path d="M84 130 Q120 150 156 130 L172 220 Q120 238 68 220 Z" fill={c} stroke={shade(c, -0.3)} strokeWidth={2} opacity={0.95} />
          </g>
        );
      default:
        return null;
    }
  };

  const renderStyleOverlay = () => {
    switch (a.style) {
      case 'plush':
        return (
          <g stroke={shade(body, -0.3)} strokeWidth={1.5} strokeLinecap="round" opacity={0.7}>
            <path d="M110 150 l6 6 m4-6 l-6 6" />
            <path d="M130 175 l6 6 m4-6 l-6 6" />
            <path d="M95 190 l6 6 m4-6 l-6 6" />
          </g>
        );
      case 'fantasy':
        return (
          <g>
            <path d="M84 150 Q56 130 62 104 Q86 116 92 140 Z" fill={mix(a.secondaryColor, '#BEE3F8', 0.6)} opacity={0.75} stroke={mix(a.accessoryColor, '#fff', 0.3)} strokeWidth={1.5} />
            <path d="M156 150 Q184 130 178 104 Q154 116 148 140 Z" fill={mix(a.secondaryColor, '#BEE3F8', 0.6)} opacity={0.75} stroke={mix(a.accessoryColor, '#fff', 0.3)} strokeWidth={1.5} />
            <g fill="#F6D468">
              <path d="M170 60 l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
              <path d="M58 100 l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
              <circle cx={185} cy={120} r={3} />
            </g>
          </g>
        );
      default:
        return null;
    }
  };

  const eyes = (
    <g>
      {closedEyes ? (
        <g stroke={outline} strokeWidth={3} strokeLinecap="round">
          <path d="M92 88 q8 6 16 0" fill="none" />
          <path d="M132 88 q8 6 16 0" fill="none" />
        </g>
      ) : (
        <g>
          <ellipse cx={100} cy={88} rx={eyeR} ry={a.style === 'anime' ? eyeR * 1.15 : eyeR} fill="#fff" stroke={outline} strokeWidth={1.2} />
          <ellipse cx={140} cy={88} rx={eyeR} ry={a.style === 'anime' ? eyeR * 1.15 : eyeR} fill="#fff" stroke={outline} strokeWidth={1.2} />
          <circle cx={100} cy={88} r={eyeR * 0.62} fill={a.eyeColor} />
          <circle cx={140} cy={88} r={eyeR * 0.62} fill={a.eyeColor} />
          <circle cx={102} cy={85} r={eyeR * 0.2} fill="#fff" />
          <circle cx={142} cy={85} r={eyeR * 0.2} fill="#fff" />
        </g>
      )}
    </g>
  );

  const noseMouth = isBird ? null : (
    <g>
      <path d="M116 100 Q120 104 124 100" fill="none" stroke={outline} strokeWidth={2.5} strokeLinecap="round" />
      <ellipse cx={120} cy={98} rx={5} ry={4} fill={mix(body, '#000', 0.55)} />
      <path d="M120 102 q0 6 -7 7 M120 102 q0 6 7 7" fill="none" stroke={outline} strokeWidth={2} strokeLinecap="round" />
    </g>
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 260"
      className={className}
      role="img"
      aria-label="Pet character"
    >
      <defs>
        <clipPath id={`bodyClip-${uid}`}>
          <ellipse cx={120} cy={190} rx={62} ry={50} />
        </clipPath>
        <clipPath id={`headClip-${uid}`}>
          <circle cx={120} cy={82} r={44} />
        </clipPath>
        <radialGradient id={`shine-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff" stopOpacity={a.style === 'plush' ? 0.08 : 0.22} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* ground shadow */}
      <ellipse cx={120} cy={246} rx={66} ry={9} fill="#000" opacity={0.08} />

      <g>{renderTail()}</g>

      {/* legs */}
      {hasLegs && !isBird && (
        <g fill={body} stroke={outline} strokeWidth={strokeWidth}>
          <rect x={80} y={215} width={17} height={30} rx={8} />
          <rect x={143} y={215} width={17} height={30} rx={8} />
        </g>
      )}

      {/* body */}
      <ellipse cx={120} cy={190} rx={62} ry={50} fill={body} stroke={outline} strokeWidth={strokeWidth} />
      {renderPattern()}
      {!isTurtle && !isBird && !isSmallPet && a.pattern !== 'tuxedo' && (
        <ellipse cx={120} cy={205} rx={30} ry={24} fill={mix(body, '#fff', 0.55)} opacity={0.7} />
      )}

      {/* turtle shell over body */}
      {isTurtle && renderSpeciesBits()}

      {renderStyleOverlay()}

      {/* head */}
      <g>
        {renderEars()}
        <circle cx={120} cy={82} r={44} fill={body} stroke={outline} strokeWidth={strokeWidth} />
        {a.pattern === 'mask' && renderPattern()}
        <circle cx={120} cy={82} r={44} fill={`url(#shine-${uid})`} />
        {renderMarking()}
        {eyes}
        {noseMouth}
        {species === 'cat' && renderSpeciesBits()}
      </g>

      {/* bird beak & wings over head group */}
      {isBird && (
        <g>
          <ellipse cx={165} cy={185} rx={26} ry={38} fill={mix(body, a.secondaryColor, 0.35)} stroke={outline} strokeWidth={strokeWidth} />
          <path d="M120 95 L108 110 L132 110 Z" fill="#F2A93B" stroke={outline} strokeWidth={strokeWidth} strokeLinejoin="round" />
        </g>
      )}

      {/* fish fins */}
      {isAquatic && renderSpeciesBits()}

      {renderAccessory()}
    </svg>
  );
}
