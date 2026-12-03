import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import cues from './cues.json';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const fr = (s: number) => Math.round(s * FPS);
const clampO = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const spr = (frame: number, delay = 0, damping = 11, stiffness = 170, mass = 0.7) =>
  spring({frame: Math.max(0, frame - delay), fps: FPS, config: {damping, stiffness, mass}});

export const lin = (
  frame: number,
  a: number,
  b: number,
  from = 0,
  to = 1,
  easing = Easing.inOut(Easing.cubic),
) => interpolate(frame, [a, b], [from, to], {...clampO, easing});

export const shake = (f: number, amp = 14) =>
  f >= 0 && f < 14 ? ((Math.sin(f * 2.4) * (14 - f)) / 14) * amp : 0;

/* ---------------- V3 EDITORIAL PALETTE ---------------- */
const BG = '#EAE0CB';
const INK = '#17140F';
const CARD = '#FCF8ED';
const CARD2 = '#F1EAD6';
const ORANGE = '#D96C33';
const ORANGE_D = '#B8551F';
const RED = '#D92B1F';
const CRAB = '#E8442E';
const MUT = '#A79B83';
const GREEN = '#1E9E6A';
const GREEN_BG = '#DDEEDD';
const GREEN_TX = '#2E7D4F';
const LILAC = '#DCD9EC';
const PEACH = '#F8E7D7';
const CODE = '#1D1A16';
const CODE_TEXT = '#F3EDDF';
const CODE_MUT = '#9A917F';
const AMBER = '#F7D774';

const CARD_STYLE: React.CSSProperties = {
  background: CARD,
  border: `2.5px solid ${INK}`,
  borderRadius: 26,
  boxShadow: '0 9px 0 rgba(23,20,15,1)',
  boxSizing: 'border-box',
};

const PILL_SHADOW = '4px 4px 0 rgba(23,20,15,1)';

const fmtID = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/* ---------------- VISUAL SCENE BOUNDARIES ---------------- */
const V_SECS: number[] = [
  0,
  cues.bounds[0],
  cues.ev.compile0,
  cues.ev.binary_slam,
  cues.bounds[1],
  cues.ev.ai_stat,
  cues.bounds[2],
  cues.bounds[3],
  cues.ev.zero_chip,
  cues.bounds[4],
  cues.bounds[5],
  cues.ev.cpu_in,
  cues.bounds[6],
  cues.ev.question_in,
];
const V_FRAMES = V_SECS.map(fr);

/* ---------------- FONTS ---------------- */
export const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([
      new FontFace('Pop', `url(${staticFile('pop-900.woff2')})`, {weight: '900'}).load(),
      new FontFace('Pop', `url(${staticFile('pop-600.woff2')})`, {weight: '600'}).load(),
      new FontFace('Mono', `url(${staticFile('mono-700.woff2')})`, {weight: '700'}).load(),
      new FontFace('Mono', `url(${staticFile('mono-400.woff2')})`, {weight: '400'}).load(),
      new FontFace('Serif', `url(${staticFile('serif-700i.woff2')})`, {
        weight: '700',
        style: 'italic',
      }).load(),
      new FontFace('Serif', `url(${staticFile('serif-900i.woff2')})`, {
        weight: '900',
        style: 'italic',
      }).load(),
    ])
      .then((fs) => {
        fs.forEach((x) => (document as unknown as {fonts: FontFaceSet}).fonts.add(x));
        continueRender(h);
      })
      .catch((e) => {
        console.error(e);
        continueRender(h);
      });
  }, [h]);
};

/* ---------------- CAMERA ---------------- */
const Cam: React.FC<{frame: number; dur: number; depth?: number; children: React.ReactNode}> = ({
  frame,
  dur,
  depth = 0.3,
  children,
}) => {
  const t = lin(frame, 0, Math.max(1, dur), 0, 1, Easing.linear);
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${1 + 0.045 * depth * t}) translate(${-24 * depth * t}px, ${-12 * depth * t}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/* ---------------- DOT GRID BACKGROUND ---------------- */
const Bg: React.FC = () => (
  <AbsoluteFill style={{background: BG}}>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <pattern id="v3-dotgrid" width={30} height={30} patternUnits="userSpaceOnUse">
          <circle cx={15} cy={15} r={2.5} fill="rgba(23,20,15,0.13)" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#v3-dotgrid)" />
    </svg>
  </AbsoluteFill>
);

/* ---------------- SVG ICONS & TILES ---------------- */
const CheckIcon: React.FC<{size?: number; color?: string; strokeWidth?: number}> = ({
  size = 22,
  color = INK,
  strokeWidth = 3.2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{display: 'block', flexShrink: 0}}>
    <path
      d="M4.5 12.5L9.5 17.5L19.5 6.5"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ApproxIcon: React.FC<{size?: number; color?: string}> = ({size = 48, color = ORANGE}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{display: 'block', flexShrink: 0}}>
    <path
      d="M7 18C12 11 18 11 24 18C30 25 36 25 41 18"
      stroke={color}
      strokeWidth={6}
      strokeLinecap="round"
    />
    <path
      d="M7 31C12 24 18 24 24 31C30 38 36 38 41 31"
      stroke={color}
      strokeWidth={6}
      strokeLinecap="round"
    />
  </svg>
);

const ChatBubbleIcon: React.FC<{size?: number; color?: string}> = ({size = 26, color = MUT}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{display: 'block', flexShrink: 0}}>
    <path
      d="M21 11.5C21 16.19 16.97 20 12 20C10.52 20 9.12 19.66 7.89 19.06L3 20.5L4.35 16.45C3.5 15.05 3 13.34 3 11.5C3 6.81 7.03 3 12 3C16.97 3 21 6.81 21 11.5Z"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ElephantIcon: React.FC<{width?: number; height?: number; style?: React.CSSProperties}> = ({
  width = 210,
  height = 175,
  style,
}) => (
  <svg width={width} height={height} viewBox="0 0 240 200" style={style}>
    <path d="M 36 108 Q 20 116 18 134" fill="none" stroke="#83838E" strokeWidth={8} strokeLinecap="round" />
    <rect x={54} y={134} width={28} height={46} rx={12} fill="#83838E" />
    <rect x={114} y={134} width={28} height={46} rx={12} fill="#83838E" />
    <ellipse cx={98} cy={112} rx={62} ry={46} fill="#83838E" />
    <circle cx={158} cy={84} r={38} fill="#83838E" />
    <path d="M 136 56 A 26 30 0 1 0 136 114 Z" fill="#6E6E78" />
    <path
      d="M 186 90 C 214 96, 204 148, 224 134"
      fill="none"
      stroke="#83838E"
      strokeWidth={18}
      strokeLinecap="round"
    />
    <circle cx={168} cy={74} r={5.5} fill={CARD} />
  </svg>
);

const CrabIcon: React.FC<{width?: number; height?: number; style?: React.CSSProperties}> = ({
  width = 210,
  height = 175,
  style,
}) => (
  <svg width={width} height={height} viewBox="0 0 240 200" style={style}>
    <path
      d="M 74 122 L 42 126 L 28 148 M 78 136 L 46 146 L 36 170 M 88 146 L 62 162 L 56 184"
      fill="none"
      stroke={CRAB}
      strokeWidth={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 166 122 L 198 126 L 212 148 M 162 136 L 194 146 L 204 170 M 152 146 L 178 162 L 184 184"
      fill="none"
      stroke={CRAB}
      strokeWidth={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M 76 106 Q 56 90 56 70" fill="none" stroke={CRAB} strokeWidth={11} strokeLinecap="round" />
    <path d="M 164 106 Q 184 90 184 70" fill="none" stroke={CRAB} strokeWidth={11} strokeLinecap="round" />
    <path d="M 56 54 L 79 48 A 24 24 0 1 1 58 30 Z" fill={CRAB} />
    <path d="M 184 54 L 182 30 A 24 24 0 1 1 161 48 Z" fill={CRAB} />
    <line x1={100} y1={90} x2={92} y2={66} stroke={CRAB} strokeWidth={9} strokeLinecap="round" />
    <circle cx={92} cy={63} r={9} fill={CRAB} />
    <circle cx={92} cy={63} r={4.5} fill={INK} />
    <line x1={140} y1={90} x2={148} y2={66} stroke={CRAB} strokeWidth={9} strokeLinecap="round" />
    <circle cx={148} cy={63} r={9} fill={CRAB} />
    <circle cx={148} cy={63} r={4.5} fill={INK} />
    <ellipse cx={120} cy={122} rx={58} ry={37} fill={CRAB} />
  </svg>
);

const Tile: React.FC<{
  bg: string;
  size?: number;
  radius?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({bg, size = 190, radius = 30, style, children}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: radius,
      border: `2.5px solid ${INK}`,
      background: bg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '5px 5px 0 rgba(23,20,15,1)',
      flexShrink: 0,
      ...style,
    }}
  >
    {children}
  </div>
);

const GoTile: React.FC<{size?: number; textSize?: number; radius?: number}> = ({
  size = 190,
  textSize,
  radius = 30,
}) => (
  <Tile bg={INK} size={size} radius={radius}>
    <span
      style={{
        fontFamily: 'Pop',
        fontWeight: 900,
        fontSize: textSize ?? Math.round((size / 190) * 84),
        color: CARD,
        letterSpacing: -2,
        lineHeight: 1,
      }}
    >
      Go
    </span>
  </Tile>
);

/* ---------------- STICKER ---------------- */
const Sticker: React.FC<{
  text: string;
  bg: string;
  rotate?: number;
  frame: number;
  delay: number;
  style?: React.CSSProperties;
}> = ({text, bg, rotate = -6, frame, delay, style}) => {
  if (frame < delay) return null;
  const f = frame - delay;
  const p = spr(frame, delay, 8, 250, 0.6);
  const sh = shake(f, 7);
  return (
    <div
      style={{
        background: bg,
        color: '#FFFFFF',
        fontFamily: 'Pop',
        fontWeight: 900,
        fontSize: 30,
        letterSpacing: -0.5,
        border: `2.5px solid ${INK}`,
        borderRadius: 14,
        padding: '10px 22px',
        boxShadow: '5px 5px 0 rgba(23,20,15,1)',
        transform: `rotate(${rotate}deg) scale(${p}) translateX(${sh}px)`,
        opacity: Math.min(1, p * 1.4),
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/* ---------------- HEADLINE ---------------- */
type HeadlinePart = {t: string; k: 'ink' | 'muted' | 'bar' | 'serifMuted'};

const SelectionHandles: React.FC = () => {
  const hs: React.CSSProperties[] = [
    {top: -7, left: -7},
    {top: -7, right: -7},
    {bottom: -7, left: -7},
    {bottom: -7, right: -7},
  ];
  return (
    <>
      {hs.map((pos, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: 11,
            height: 11,
            background: '#FFFFFF',
            border: `2px solid ${INK}`,
            boxSizing: 'border-box',
            ...pos,
          }}
        />
      ))}
    </>
  );
};

const HeadlineRow: React.FC<{
  parts: HeadlinePart[];
  size: number;
  frame: number;
  startOrder: number;
  delay: number;
}> = ({parts, size, frame, startOrder, delay}) => {
  let cursor = startOrder;
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        columnGap: Math.round(size * 0.24),
        rowGap: Math.round(size * 0.14),
      }}
    >
      {parts.map((part, pi) => {
        if (part.k === 'bar') {
          const barIdx = cursor;
          cursor += 1;
          const p = spr(frame, delay + barIdx * 3, 12, 180);
          return (
            <span
              key={pi}
              style={{
                position: 'relative',
                display: 'inline-block',
                fontFamily: 'Serif',
                fontWeight: 900,
                fontStyle: 'italic',
                fontSize: size,
                lineHeight: 1.08,
                color: '#FFFFFF',
                background: ORANGE,
                padding: '4px 20px 8px',
                borderRadius: 6,
                transform: `scaleX(${p})`,
                transformOrigin: 'left center',
                opacity: p > 0.02 ? 1 : 0,
              }}
            >
              <span style={{opacity: lin(p, 0.25, 0.85, 0, 1, Easing.linear)}}>{part.t}</span>
              <SelectionHandles />
            </span>
          );
        }

        const words = part.t.split(' ');
        const isSerif = part.k === 'serifMuted';
        const isMuted = part.k === 'muted' || isSerif;
        return (
          <React.Fragment key={pi}>
            {words.map((w, wi) => {
              const wordIdx = cursor;
              cursor += 1;
              const p = spr(frame, delay + wordIdx * 3, 11, 190);
              return (
                <span
                  key={`${pi}-${wi}`}
                  style={{
                    display: 'inline-block',
                    overflow: 'hidden',
                    paddingBottom: Math.round(size * 0.12),
                    marginBottom: -Math.round(size * 0.12),
                  }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      fontFamily: isSerif ? 'Serif' : 'Pop',
                      fontWeight: isSerif ? 700 : 900,
                      fontStyle: isSerif ? 'italic' : 'normal',
                      fontSize: size,
                      lineHeight: 1.08,
                      letterSpacing: isSerif ? 0 : -1,
                      color: isMuted ? MUT : INK,
                      transform: `translateY(${(1 - p) * 115}%)`,
                      opacity: Math.min(1, p * 2),
                    }}
                  >
                    {w}
                  </span>
                </span>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Headline: React.FC<{
  parts?: HeadlinePart[];
  lines?: HeadlinePart[][];
  size?: number;
  delay?: number;
  frame: number;
  style?: React.CSSProperties;
}> = ({parts, lines, size = 64, delay = 0, frame, style}) => {
  const rowList = lines ?? (parts ? [parts] : []);
  let runningOrder = 0;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: Math.round(size * 0.16),
        ...style,
      }}
    >
      {rowList.map((row, idx) => {
        const startOrder = runningOrder;
        row.forEach((p) => {
          runningOrder += p.k === 'bar' ? 1 : p.t.split(' ').length;
        });
        return (
          <HeadlineRow
            key={idx}
            parts={row}
            size={size}
            frame={frame}
            startOrder={startOrder}
            delay={delay}
          />
        );
      })}
    </div>
  );
};

/* ---------------- CODE PANEL ---------------- */
const Tok: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span
    style={{
      background: ORANGE,
      color: '#FFFFFF',
      padding: '2px 10px',
      borderRadius: 6,
      fontFamily: 'Mono',
      fontWeight: 700,
    }}
  >
    {children}
  </span>
);

const CodePanel: React.FC<{
  title: string;
  frame: number;
  delay?: number;
  children: React.ReactNode;
}> = ({title, frame, delay = 0, children}) => {
  const p = spr(frame, delay, 11, 180);
  const items = React.Children.toArray(children);
  return (
    <div
      style={{
        width: 880,
        background: CODE,
        borderRadius: 22,
        border: `2.5px solid ${INK}`,
        boxShadow: '0 9px 0 rgba(23,20,15,1)',
        boxSizing: 'border-box',
        overflow: 'hidden',
        transform: `scale(${0.94 + 0.06 * p}) translateY(${(1 - p) * 24}px)`,
        opacity: p,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '16px 24px',
        }}
      >
        <div style={{width: 12, height: 12, borderRadius: 99, background: '#FF5F57'}} />
        <div style={{width: 12, height: 12, borderRadius: 99, background: '#FEBC2E'}} />
        <div style={{width: 12, height: 12, borderRadius: 99, background: '#28C840'}} />
        <span style={{fontFamily: 'Mono', fontWeight: 400, fontSize: 23, color: CODE_MUT, marginLeft: 10}}>
          {title}
        </span>
      </div>
      <div style={{height: 1, background: 'rgba(255,255,255,0.08)'}} />
      <div style={{padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 18}}>
        {items.map((child, idx) => {
          const lp = spr(frame, delay + 6 + idx * 8, 12, 185);
          return (
            <div
              key={idx}
              style={{
                fontFamily: 'Mono',
                fontWeight: 700,
                fontSize: 30,
                color: CODE_TEXT,
                lineHeight: 1.4,
                transform: `translateX(${(1 - lp) * 22}px)`,
                opacity: lp,
              }}
            >
              {child}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- TOP BAR ---------------- */
const TopBar: React.FC<{frame: number}> = ({frame}) => {
  const total = fr(cues.dur);
  let visualIndex = 0;
  for (let i = V_FRAMES.length - 1; i >= 0; i--) {
    if (frame >= V_FRAMES[i]) {
      visualIndex = i;
      break;
    }
  }
  const segStart = V_FRAMES[visualIndex];
  const segEnd = visualIndex < V_FRAMES.length - 1 ? V_FRAMES[visualIndex + 1] : total;
  const progress = Math.max(0, Math.min(1, (frame - segStart) / Math.max(1, segEnd - segStart)));
  const blinkOn = Math.floor(frame / 15) % 2 === 0;

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 3}}>
      {/* Row 1 */}
      <div
        style={{
          position: 'absolute',
          top: 54,
          left: 60,
          right: 60,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center'}}>
          <span
            style={{
              fontFamily: 'Pop',
              fontWeight: 900,
              fontSize: 38,
              color: INK,
              letterSpacing: -1,
              lineHeight: 1,
            }}
          >
            DIBEDAH
          </span>
          <span
            style={{
              fontFamily: 'Pop',
              fontWeight: 900,
              fontSize: 38,
              color: ORANGE,
              lineHeight: 1,
            }}
          >
            _
          </span>
          <div
            style={{
              width: 18,
              height: 32,
              background: ORANGE,
              marginLeft: 4,
              opacity: blinkOn ? 1 : 0,
            }}
          />
        </div>

        <div
          style={{
            background: INK,
            color: CARD,
            fontFamily: 'Mono',
            fontWeight: 700,
            fontSize: 24,
            borderRadius: 999,
            padding: '10px 22px',
          }}
        >
          EP.03 · LARAVEL RUST &amp; GO
        </div>
      </div>

      {/* Row 2 */}
      <div
        style={{
          position: 'absolute',
          top: 126,
          left: 60,
          right: 60,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            background: CARD,
            border: `2.5px solid ${INK}`,
            borderRadius: 999,
            padding: '8px 20px',
            fontFamily: 'Mono',
            fontWeight: 700,
            fontSize: 27,
            color: INK,
            lineHeight: 1,
          }}
        >
          {`${visualIndex + 1}/14`}
        </div>

        <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
          {V_FRAMES.map((_, i) => {
            const fill = i < visualIndex ? 1 : i === visualIndex ? progress : 0;
            return (
              <div
                key={i}
                style={{
                  width: 46,
                  height: 17,
                  borderRadius: 9,
                  border: `2px solid ${INK}`,
                  background: CARD,
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${fill * 100}%`,
                    background: ORANGE,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------------- CAPTIONS ---------------- */
const Captions: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS;
  const idx = cues.captions.findIndex((c) => t >= c.start && t < c.end);
  if (idx < 0) return null;
  const c = cues.captions[idx];
  const local = frame - fr(c.start);
  const p = spr(local, 0, 13, 200);
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        bottom: 552,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 4,
      }}
    >
      <div
        style={{
          background: INK,
          borderRadius: 22,
          padding: '20px 34px',
          border: '2.5px solid rgba(23,20,15,1)',
          boxShadow: '6px 6px 0 rgba(23,20,15,0.9)',
          transform: `scale(${0.92 + 0.08 * p})`,
          opacity: p,
        }}
      >
        <div
          style={{
            fontFamily: 'Pop',
            fontWeight: 600,
            fontSize: 46,
            color: '#FCF8ED',
            textAlign: 'center',
            lineHeight: 1.25,
          }}
        >
          {c.text}
        </div>
      </div>
    </div>
  );
};

/* ---------------- SCENE 1 (SEG1 / V1 HOOK) ---------------- */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = fr(cues.bounds[0]);
  const rustF = fr(cues.ev.rust_in);
  const goF = fr(cues.ev.go_in);
  const stampF = fr(cues.ev.stamp_otwell);
  const x18F = fr(cues.ev.x18_slam);

  const mainCardP = spr(frame, 4, 11, 175);
  const goCardP = spr(frame, goF, 11, 180);
  const stampP = spr(frame, stampF, 10, 200);
  const x18P = spr(frame, x18F, 8, 260, 0.65);
  const x18Sh = shake(frame - x18F, 14);

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill>
        <div style={{position: 'absolute', top: 215, left: 60, right: 60}}>
          <Headline
            frame={frame}
            size={62}
            lines={[
              [
                {t: 'Laravel', k: 'ink'},
                {t: 'baru rilis di', k: 'ink'},
              ],
              [
                {t: 'Rust', k: 'bar'},
                {t: 'dan', k: 'ink'},
                {t: 'Go', k: 'bar'},
              ],
            ]}
          />
        </div>

        {/* Main Rust card */}
        <div
          style={{
            position: 'absolute',
            top: 448,
            left: 100,
            width: 880,
            ...CARD_STYLE,
            padding: 34,
            display: 'flex',
            alignItems: 'center',
            gap: 32,
            transform: `scale(${0.92 + 0.08 * mainCardP}) translateY(${(1 - mainCardP) * 28}px)`,
            opacity: mainCardP,
          }}
        >
          <Tile bg={PEACH} size={172} radius={28}>
            <CrabIcon width={120} height={100} />
          </Tile>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14}}>
            <div
              style={{
                fontFamily: 'Pop',
                fontWeight: 900,
                fontSize: 84,
                color: INK,
                letterSpacing: -1,
                lineHeight: 0.95,
              }}
            >
              Laravel
            </div>
            <div
              style={{
                background: ORANGE,
                color: '#FFFFFF',
                fontFamily: 'Mono',
                fontWeight: 700,
                fontSize: 27,
                padding: '8px 22px',
                borderRadius: 999,
                border: `2px solid ${INK}`,
                boxShadow: PILL_SHADOW,
              }}
            >
              versi Rust
            </div>
          </div>
          <Sticker
            text="BARU!"
            bg={ORANGE}
            rotate={6}
            frame={frame}
            delay={rustF}
            style={{position: 'absolute', top: -24, right: -18}}
          />
        </div>

        {/* Second Go card */}
        {frame >= goF - 2 && (
          <div
            style={{
              position: 'absolute',
              top: 722,
              left: 100,
              width: 880,
              ...CARD_STYLE,
              padding: 26,
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              transform: `scale(${0.9 + 0.1 * goCardP}) translateY(${(1 - goCardP) * 26}px)`,
              opacity: goCardP,
            }}
          >
            <GoTile size={110} textSize={48} radius={22} />
            <div
              style={{
                fontFamily: 'Pop',
                fontWeight: 900,
                fontSize: 60,
                color: INK,
                letterSpacing: -1,
                lineHeight: 1,
              }}
            >
              Laravel
            </div>
            <div
              style={{
                marginLeft: 'auto',
                background: INK,
                color: '#FFFFFF',
                fontFamily: 'Mono',
                fontWeight: 700,
                fontSize: 26,
                padding: '10px 24px',
                borderRadius: 999,
                border: `2px solid ${INK}`,
                boxShadow: PILL_SHADOW,
              }}
            >
              versi Go
            </div>
          </div>
        )}

        {/* Official stamp pill */}
        {frame >= stampF - 2 && (
          <div
            style={{
              position: 'absolute',
              top: 918,
              left: 60,
              right: 60,
              display: 'flex',
              justifyContent: 'center',
              transform: `scale(${0.86 + 0.14 * stampP})`,
              opacity: stampP,
            }}
          >
            <div
              style={{
                background: CARD,
                border: `2px solid ${INK}`,
                borderRadius: 999,
                padding: '12px 26px',
                boxShadow: PILL_SHADOW,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <CheckIcon size={24} color={INK} strokeWidth={3.2} />
              <span style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 25, color: INK}}>
                RESMI DARI TAYLOR OTWELL — PEMBUAT LARAVEL
              </span>
            </div>
          </div>
        )}

        {/* 18x slam row */}
        {frame >= x18F - 2 && (
          <div
            style={{
              position: 'absolute',
              top: 1020,
              left: 40,
              right: 40,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 20,
              transform: `scale(${0.7 + 0.3 * x18P}) translateX(${x18Sh}px)`,
              opacity: Math.min(1, x18P * 1.4),
            }}
          >
            <ElephantIcon width={90} height={75} />
            <span style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 30, color: MUT}}>
              PHP-nya kalah
            </span>
            <span
              style={{
                fontFamily: 'Pop',
                fontWeight: 900,
                fontSize: 105,
                color: ORANGE,
                letterSpacing: -2,
                lineHeight: 1,
              }}
            >
              18× LIPAT
            </span>
          </div>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 2 (V2 RELEASE, V3 TERMINAL, V4 BINARY) ---------------- */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const segStart = cues.bounds[0];
  const dur = fr(cues.bounds[1] - segStart);
  const compileF = fr(cues.ev.compile0 - segStart);
  const binaryF = fr(cues.ev.binary_slam - segStart);
  const noInterpF = fr(cues.ev.no_interp - segStart);

  // V2 Release
  const v2Op = frame < compileF ? 1 : 0;
  const relCardP = spr(frame, 4, 11, 180);
  const chipsP = spr(frame, 20, 11, 185);

  // V3 Terminal
  const inV3 = frame >= compileF && frame < binaryF;
  const f3 = frame - compileF;
  const tilesP = spr(f3, 2, 11, 180);
  const compilePct = Math.round(lin(frame, compileF, binaryF - 4, 0, 100, Easing.out(Easing.cubic)));

  // V4 Binary
  const inV4 = frame >= binaryF;
  const f4 = frame - binaryF;
  const binCardP = spr(f4, 0, 9, 230);
  const binSh = shake(f4, 10);
  const row1P = spr(frame, noInterpF - 8, 11, 185);
  const row2P = spr(frame, noInterpF + 7, 11, 185);
  const strike1 = lin(frame, noInterpF, noInterpF + 10, 0, 1, Easing.out(Easing.cubic));
  const strike2 = lin(frame, noInterpF + 15, noInterpF + 25, 0, 1, Easing.out(Easing.cubic));

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill>
        {/* V2 RELEASE */}
        {v2Op > 0 && (
          <AbsoluteFill>
            <div style={{position: 'absolute', top: 220, left: 60, right: 60}}>
              <Headline
                frame={frame}
                size={64}
                parts={[
                  {t: 'Masih beta', k: 'bar'},
                  {t: ', open source', k: 'muted'},
                ]}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                top: 425,
                left: 100,
                width: 880,
                ...CARD_STYLE,
                padding: 32,
                display: 'flex',
                alignItems: 'center',
                gap: 32,
                transform: `scale(${0.92 + 0.08 * relCardP}) translateY(${(1 - relCardP) * 24}px)`,
                opacity: relCardP,
              }}
            >
              {/* Calendar tile */}
              <div
                style={{
                  width: 190,
                  borderRadius: 20,
                  border: `2.5px solid ${INK}`,
                  boxShadow: '5px 5px 0 rgba(23,20,15,1)',
                  overflow: 'hidden',
                  flexShrink: 0,
                  background: CARD,
                }}
              >
                <div
                  style={{
                    background: ORANGE,
                    color: '#FFFFFF',
                    fontFamily: 'Pop',
                    fontWeight: 900,
                    fontSize: 30,
                    textAlign: 'center',
                    padding: '8px 0',
                    borderBottom: `2.5px solid ${INK}`,
                  }}
                >
                  DES
                </div>
                <div style={{padding: '12px 0 14px', textAlign: 'center'}}>
                  <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 92, color: INK, lineHeight: 0.95}}>
                    1
                  </div>
                  <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 28, color: MUT, marginTop: 4}}>
                    2026
                  </div>
                </div>
              </div>

              {/* Release info */}
              <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
                <div
                  style={{
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 24,
                    color: MUT,
                    letterSpacing: 2,
                  }}
                >
                  DIRILIS OLEH
                </div>
                <div
                  style={{
                    fontFamily: 'Pop',
                    fontWeight: 900,
                    fontSize: 58,
                    color: INK,
                    letterSpacing: -1,
                    lineHeight: 1.05,
                  }}
                >
                  Taylor Otwell
                </div>
                <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 26, color: INK, lineHeight: 1.35}}>
                  pembuat Laravel · framework ditulis ulang dari nol
                </div>
              </div>
            </div>

            <div
              style={{
                position: 'absolute',
                top: 760,
                left: 60,
                right: 60,
                display: 'flex',
                justifyContent: 'center',
                gap: 20,
                transform: `scale(${0.9 + 0.1 * chipsP})`,
                opacity: chipsP,
              }}
            >
              <div
                style={{
                  background: ORANGE,
                  color: '#FFFFFF',
                  fontFamily: 'Pop',
                  fontWeight: 900,
                  fontSize: 28,
                  padding: '10px 28px',
                  borderRadius: 999,
                  border: `2px solid ${INK}`,
                  boxShadow: PILL_SHADOW,
                }}
              >
                BETA
              </div>
              <div
                style={{
                  background: GREEN_BG,
                  color: GREEN_TX,
                  fontFamily: 'Mono',
                  fontWeight: 700,
                  fontSize: 25,
                  padding: '12px 28px',
                  borderRadius: 999,
                  border: `2px solid ${GREEN_TX}`,
                  boxShadow: PILL_SHADOW,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                OPEN SOURCE · MIT
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* V3 TERMINAL */}
        {inV3 && (
          <AbsoluteFill>
            <div style={{position: 'absolute', top: 220, left: 60, right: 60}}>
              <Headline
                frame={f3}
                size={64}
                parts={[
                  {t: 'Rasanya', k: 'ink'},
                  {t: 'tetap Laravel', k: 'bar'},
                ]}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                top: 410,
                left: 60,
                right: 60,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 28,
                transform: `scale(${0.9 + 0.1 * tilesP})`,
                opacity: tilesP,
              }}
            >
              <Tile bg={LILAC} size={170} radius={28}>
                <ElephantIcon width={110} height={92} />
              </Tile>
              <ApproxIcon size={54} color={ORANGE} />
              <Tile bg={PEACH} size={170} radius={28}>
                <CrabIcon width={110} height={92} />
              </Tile>
            </div>

            <div style={{position: 'absolute', top: 640, left: 100}}>
              <CodePanel title="terminal — laravel new" frame={f3} delay={6}>
                <div>
                  <span>$ laravel new app </span>
                  <Tok>--rust</Tok>
                </div>
                <div style={{color: CODE_MUT, fontWeight: 400, fontSize: 26}}>
                  compiling axum · tokio · async runtime
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 6}}>
                  <div
                    style={{
                      flex: 1,
                      height: 16,
                      borderRadius: 8,
                      background: 'rgba(255,255,255,0.12)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${compilePct}%`,
                        background: ORANGE,
                        borderRadius: 8,
                      }}
                    />
                  </div>
                  <span style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 26, color: CODE_TEXT, minWidth: 74, textAlign: 'right'}}>
                    {`${compilePct}%`}
                  </span>
                </div>
              </CodePanel>
            </div>
          </AbsoluteFill>
        )}

        {/* V4 BINARY */}
        {inV4 && (
          <AbsoluteFill>
            <div
              style={{
                position: 'absolute',
                top: 410,
                left: 100,
                width: 880,
                ...CARD_STYLE,
                padding: '38px 36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 24,
                transform: `scale(${0.86 + 0.14 * binCardP}) translateX(${binSh}px)`,
                opacity: Math.min(1, binCardP * 1.4),
              }}
            >
              <div style={{flex: 1, textAlign: 'center'}}>
                <div
                  style={{
                    fontFamily: 'Pop',
                    fontWeight: 900,
                    fontSize: 76,
                    color: INK,
                    letterSpacing: -1,
                    lineHeight: 1.02,
                  }}
                >
                  1 FILE BINARY
                </div>
                <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 26, color: MUT, marginTop: 14}}>
                  hasil compile: satu file executable
                </div>
              </div>
              <CrabIcon width={108} height={90} />
            </div>

            {[
              {label: 'interpreter', top: 750, p: row1P, strike: strike1},
              {label: 'boot cycle', top: 875, p: row2P, strike: strike2},
            ].map((row, idx) => (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  top: row.top,
                  left: 130,
                  width: 820,
                  background: CARD,
                  border: `2.5px solid ${INK}`,
                  borderRadius: 999,
                  boxShadow: PILL_SHADOW,
                  padding: '20px 32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transform: `translateY(${(1 - row.p) * 20}px)`,
                  opacity: row.p,
                }}
              >
                <div style={{position: 'relative', display: 'inline-block'}}>
                  <span style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 30, color: INK}}>
                    {row.label}
                  </span>
                  <div
                    style={{
                      position: 'absolute',
                      left: -6,
                      right: -6,
                      top: '50%',
                      height: 6,
                      background: RED,
                      borderRadius: 3,
                      transform: `translateY(-50%) scaleX(${row.strike})`,
                      transformOrigin: 'left center',
                    }}
                  />
                </div>

                <div
                  style={{
                    background: RED,
                    color: '#FFFFFF',
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 24,
                    padding: '8px 20px',
                    borderRadius: 999,
                    border: `2px solid ${INK}`,
                  }}
                >
                  NGGAK ADA
                </div>
              </div>
            ))}
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 3 (V5 FITUR, V6 AI) ---------------- */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const segStart = cues.bounds[1];
  const dur = fr(cues.bounds[2] - segStart);
  const chips0F = fr(cues.ev.chips0 - segStart);
  const aiF = fr(cues.ev.ai_stat - segStart);
  const skillF = fr(cues.ev.skill_badge - segStart);

  const inV5 = frame < aiF;
  const f6 = frame - aiF;

  const features = ['routing', 'ORM', 'queue', 'mail', 'auth', 'session', 'Inertia'];
  const row1 = features.slice(0, 4);
  const row2 = features.slice(4);

  const aiPct = Math.round(lin(frame, aiF, aiF + fr(1.6), 0, 76, Easing.out(Easing.cubic)));
  const skillP = spr(frame, skillF, 11, 190);
  const aiLabelP = spr(f6, 12, 12, 180);

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill>
        {/* V5 FITUR */}
        {inV5 && (
          <AbsoluteFill>
            <div style={{position: 'absolute', top: 220, left: 60, right: 60}}>
              <Headline
                frame={frame}
                size={62}
                lines={[
                  [
                    {t: 'Fiturnya', k: 'ink'},
                    {t: 'hampir', k: 'muted'},
                  ],
                  [{t: 'setara PHP', k: 'bar'}],
                ]}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                top: 470,
                left: 60,
                right: 60,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 20,
              }}
            >
              {[row1, row2].map((row, rIdx) => (
                <div key={rIdx} style={{display: 'flex', justifyContent: 'center', gap: 20}}>
                  {row.map((label, cIdx) => {
                    const idx = rIdx === 0 ? cIdx : 4 + cIdx;
                    const p = spr(frame, chips0F + idx * fr(cues.ev.chips_step), 10, 210);
                    const isInertia = label === 'Inertia';
                    return (
                      <div
                        key={label}
                        style={{
                          width: 200,
                          height: 116,
                          background: isInertia ? ORANGE : CARD,
                          border: `2.5px solid ${INK}`,
                          borderRadius: 18,
                          boxShadow: PILL_SHADOW,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 10,
                          transform: `scale(${0.75 + 0.25 * p})`,
                          opacity: p,
                        }}
                      >
                        <div
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 99,
                            background: isInertia ? '#FFFFFF' : ORANGE,
                            flexShrink: 0,
                          }}
                        />
                        <span
                          style={{
                            fontFamily: 'Mono',
                            fontWeight: 700,
                            fontSize: 26,
                            color: isInertia ? '#FFFFFF' : INK,
                          }}
                        >
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div
              style={{
                position: 'absolute',
                top: 762,
                left: 60,
                right: 60,
                textAlign: 'center',
                fontFamily: 'Mono',
                fontWeight: 700,
                fontSize: 25,
                color: MUT,
                opacity: lin(frame, chips0F, chips0F + 20),
              }}
            >
              routing · ORM · queue · mail · auth · session · Inertia
            </div>
          </AbsoluteFill>
        )}

        {/* V6 AI */}
        {!inV5 && (
          <AbsoluteFill>
            <div style={{position: 'absolute', top: 220, left: 60, right: 60}}>
              <Headline
                frame={f6}
                size={62}
                parts={[
                  {t: 'Mayoritas kode', k: 'ink'},
                  {t: 'ditulis AI', k: 'bar'},
                ]}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                top: 430,
                left: 60,
                right: 60,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 24,
              }}
            >
              <span
                style={{
                  fontFamily: 'Pop',
                  fontWeight: 900,
                  fontSize: 170,
                  color: ORANGE,
                  letterSpacing: -4,
                  lineHeight: 1,
                }}
              >
                {`${aiPct}%`}
              </span>
              <div style={{transform: `translateY(${Math.sin(f6 * 0.12) * 8}px) rotate(-12deg)`}}>
                <CrabIcon width={115} height={96} />
              </div>
            </div>

            <div
              style={{
                position: 'absolute',
                top: 660,
                left: 60,
                right: 60,
                textAlign: 'center',
                fontFamily: 'Mono',
                fontWeight: 700,
                fontSize: 27,
                color: INK,
                opacity: aiLabelP,
              }}
            >
              commit framework ditulis AI agent (Amp)
            </div>

            {frame >= skillF - 2 && (
              <div
                style={{
                  position: 'absolute',
                  top: 760,
                  left: 60,
                  right: 60,
                  display: 'flex',
                  justifyContent: 'center',
                  transform: `scale(${0.86 + 0.14 * skillP})`,
                  opacity: skillP,
                }}
              >
                <div
                  style={{
                    background: INK,
                    color: '#FFFFFF',
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 26,
                    borderRadius: 999,
                    padding: '16px 32px',
                    border: `2px solid ${INK}`,
                    boxShadow: '5px 5px 0 rgba(23,20,15,0.3)',
                    textAlign: 'center',
                  }}
                >
                  AI SKILLS INCLUDED — tiap app baru dibekali skill AI agent
                </div>
              </div>
            )}
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 4 (V7 GAP) ---------------- */
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const segStart = cues.bounds[2];
  const dur = fr(cues.bounds[3] - segStart);
  const betaF = fr(cues.ev.beta_stamp - segStart);
  const bladeF = fr(cues.ev.blade_x - segStart);
  const rollbackF = fr(cues.ev.rollback_x - segStart);

  const rows = [
    {
      text: 'Blade',
      tag: 'BELUM ADA',
      tagBg: RED,
      strikeF: bladeF,
    },
    {
      text: 'migration — forward only',
      tag: 'BISA',
      tagBg: GREEN,
      strikeF: null,
    },
    {
      text: 'migration — rollback',
      tag: 'BELUM BISA',
      tagBg: RED,
      strikeF: rollbackF,
    },
  ];

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill>
        <div style={{position: 'absolute', top: 220, left: 60, right: 60}}>
          <Headline
            frame={frame}
            size={64}
            parts={[
              {t: 'Tapi ini', k: 'ink'},
              {t: 'masih beta', k: 'bar'},
            ]}
          />
        </div>

        <div
          style={{
            position: 'absolute',
            top: 470,
            left: 120,
            width: 840,
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
          }}
        >
          {rows.map((r, i) => {
            const p = spr(frame, 8 + i * 10, 11, 185);
            const strikeP =
              r.strikeF !== null ? lin(frame, r.strikeF, r.strikeF + 10, 0, 1, Easing.out(Easing.cubic)) : 0;
            return (
              <div
                key={r.text}
                style={{
                  ...CARD_STYLE,
                  padding: '26px 32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 20,
                  transform: `translateY(${(1 - p) * 24}px)`,
                  opacity: p,
                }}
              >
                <div style={{position: 'relative', display: 'inline-block'}}>
                  <span style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 31, color: INK}}>
                    {r.text}
                  </span>
                  {r.strikeF !== null && (
                    <div
                      style={{
                        position: 'absolute',
                        left: -6,
                        right: -6,
                        top: '50%',
                        height: 6,
                        background: RED,
                        borderRadius: 3,
                        transform: `translateY(-50%) scaleX(${strikeP})`,
                        transformOrigin: 'left center',
                      }}
                    />
                  )}
                </div>

                <div
                  style={{
                    background: r.tagBg,
                    color: '#FFFFFF',
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 24,
                    borderRadius: 10,
                    padding: '8px 18px',
                    border: `2px solid ${INK}`,
                    flexShrink: 0,
                  }}
                >
                  {r.tag}
                </div>
              </div>
            );
          })}
        </div>

        <Sticker
          text="MASIH BETA"
          bg={RED}
          rotate={6}
          frame={frame}
          delay={betaF}
          style={{position: 'absolute', top: 980, right: 90}}
        />
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 5 (V8 GO INTRO, V9 GO STDLIB/VS) ---------------- */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const segStart = cues.bounds[3];
  const dur = fr(cues.bounds[4] - segStart);
  const goPanelF = fr(cues.ev.go_panel - segStart);
  const zeroF = fr(cues.ev.zero_chip - segStart);
  const vsF = fr(cues.ev.vs_in - segStart);

  const inV8 = frame < zeroF;
  const goCardP = spr(frame, goPanelF, 11, 180);
  const subV8P = spr(frame, fr(1.2), 12, 180);

  const f9 = frame - zeroF;
  const pillsP = spr(f9, 0, 11, 185);
  const barSlamP = spr(f9, 2, 8, 250, 0.65);
  const vsCardP = spr(frame, vsF, 11, 180);
  const colSlideP = spr(frame, vsF + 4, 11, 175);

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill>
        {/* V8 GO INTRO */}
        {inV8 && (
          <AbsoluteFill>
            <div
              style={{
                position: 'absolute',
                top: 230,
                left: 60,
                right: 60,
                textAlign: 'center',
                fontFamily: 'Mono',
                fontWeight: 700,
                fontSize: 25,
                color: MUT,
                letterSpacing: 1.5,
              }}
            >
              SEHARI SETELAHNYA — 2 DESEMBER
            </div>

            <div
              style={{
                position: 'absolute',
                top: 330,
                left: 100,
                width: 880,
                ...CARD_STYLE,
                padding: 34,
                display: 'flex',
                alignItems: 'center',
                gap: 32,
                transform: `scale(${0.92 + 0.08 * goCardP}) translateY(${(1 - goCardP) * 26}px)`,
                opacity: goCardP,
              }}
            >
              <GoTile size={172} textSize={78} radius={28} />
              <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14}}>
                <div
                  style={{
                    fontFamily: 'Pop',
                    fontWeight: 900,
                    fontSize: 84,
                    color: INK,
                    letterSpacing: -1,
                    lineHeight: 0.95,
                  }}
                >
                  Laravel
                </div>
                <div
                  style={{
                    background: INK,
                    color: '#FFFFFF',
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 27,
                    padding: '8px 22px',
                    borderRadius: 999,
                    border: `2px solid ${INK}`,
                    boxShadow: PILL_SHADOW,
                  }}
                >
                  versi Go
                </div>
              </div>
              <Sticker
                text="BARU!"
                bg={ORANGE}
                rotate={6}
                frame={frame}
                delay={goPanelF + fr(0.3)}
                style={{position: 'absolute', top: -24, right: -18}}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                top: 635,
                left: 60,
                right: 60,
                textAlign: 'center',
                fontFamily: 'Mono',
                fontWeight: 700,
                fontSize: 27,
                color: INK,
                opacity: subV8P,
                transform: `translateY(${(1 - subV8P) * 14}px)`,
              }}
            >
              fiturnya setara versi Rust
            </div>
          </AbsoluteFill>
        )}

        {/* V9 GO STDLIB / VS */}
        {!inV8 && (
          <AbsoluteFill>
            <div
              style={{
                position: 'absolute',
                top: 235,
                left: 60,
                right: 60,
                display: 'flex',
                justifyContent: 'center',
                gap: 20,
                transform: `scale(${0.92 + 0.08 * pillsP})`,
                opacity: pillsP,
              }}
            >
              {['stdlib net/http', 'goroutines'].map((txt) => (
                <div
                  key={txt}
                  style={{
                    background: CARD,
                    border: `2px solid ${INK}`,
                    borderRadius: 999,
                    padding: '12px 26px',
                    boxShadow: PILL_SHADOW,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div style={{width: 11, height: 11, borderRadius: 99, background: ORANGE}} />
                  <span style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 26, color: INK}}>{txt}</span>
                </div>
              ))}
            </div>

            {/* Highlight bar */}
            <div
              style={{
                position: 'absolute',
                top: 365,
                left: 60,
                right: 60,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  background: ORANGE,
                  color: '#FFFFFF',
                  fontFamily: 'Serif',
                  fontWeight: 900,
                  fontStyle: 'italic',
                  fontSize: 54,
                  padding: '10px 28px',
                  borderRadius: 6,
                  transform: `scale(${0.75 + 0.25 * barSlamP})`,
                  opacity: Math.min(1, barSlamP * 1.4),
                }}
              >
                0 framework pihak ketiga
                <SelectionHandles />
              </div>
            </div>

            {/* VS Card */}
            {frame >= vsF - 2 && (
              <div
                style={{
                  position: 'absolute',
                  top: 600,
                  left: 100,
                  width: 880,
                  ...CARD_STYLE,
                  padding: 30,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 18,
                  transform: `scale(${0.93 + 0.07 * vsCardP})`,
                  opacity: vsCardP,
                }}
              >
                {/* Left Rust */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                    transform: `translateX(${(1 - colSlideP) * -45}px)`,
                    opacity: colSlideP,
                  }}
                >
                  <Tile bg={PEACH} size={120} radius={24}>
                    <CrabIcon width={84} height={70} />
                  </Tile>
                  <div
                    style={{
                      background: ORANGE,
                      color: '#FFFFFF',
                      fontFamily: 'Mono',
                      fontWeight: 700,
                      fontSize: 23,
                      padding: '6px 20px',
                      borderRadius: 999,
                      border: `2px solid ${INK}`,
                    }}
                  >
                    RUST
                  </div>
                  <div
                    style={{
                      fontFamily: 'Mono',
                      fontWeight: 700,
                      fontSize: 24,
                      color: INK,
                      textAlign: 'center',
                      lineHeight: 1.45,
                    }}
                  >
                    <div>kecepatan maksimal</div>
                    <div>rasa magical Laravel</div>
                  </div>
                </div>

                {/* Center VS */}
                <div
                  style={{
                    fontFamily: 'Pop',
                    fontWeight: 900,
                    fontSize: 40,
                    color: ORANGE_D,
                    padding: '0 8px',
                    flexShrink: 0,
                  }}
                >
                  VS
                </div>

                {/* Right Go */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                    transform: `translateX(${(1 - colSlideP) * 45}px)`,
                    opacity: colSlideP,
                  }}
                >
                  <GoTile size={120} textSize={54} radius={24} />
                  <div
                    style={{
                      background: INK,
                      color: '#FFFFFF',
                      fontFamily: 'Mono',
                      fontWeight: 700,
                      fontSize: 23,
                      padding: '6px 20px',
                      borderRadius: 999,
                      border: `2px solid ${INK}`,
                    }}
                  >
                    GO
                  </div>
                  <div
                    style={{
                      fontFamily: 'Mono',
                      fontWeight: 700,
                      fontSize: 24,
                      color: INK,
                      textAlign: 'center',
                      lineHeight: 1.45,
                    }}
                  >
                    <div>hampir sama kencang</div>
                    <div>bahasa simpel</div>
                    <div>compile hitungan detik</div>
                  </div>
                </div>
              </div>
            )}
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 6 (V10 BENCHMARK) ---------------- */
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const segStart = cues.bounds[4];
  const dur = fr(cues.bounds[5] - segStart);
  const count0F = fr(cues.ev.count0 - segStart);
  const rustSlamF = fr(cues.ev.rust_slam - segStart);
  const phpF = fr(cues.ev.php_in - segStart);
  const x18F = fr(cues.ev.bench_x18 - segStart);

  const chartP = spr(frame, 10, 11, 180);
  const rustT = lin(frame, count0F, rustSlamF, 0, 1, Easing.out(Easing.cubic));
  const rustReq = Math.round(rustT * 1774);
  const rustBarPct = rustT * 100;
  const phpPulse = frame >= phpF ? 1 + 0.04 * Math.sin(Math.min(Math.PI, (frame - phpF) * 0.3)) : 1;

  const x18P = spr(frame, x18F, 8, 260, 0.65);
  const x18Sh = shake(frame - x18F, 14);
  const tableP = spr(frame, rustSlamF, 11, 180);

  const tableRows = [
    {text: 'Laravel Rust — 1.774 req/s · median 65 ms · RAM 179 MB', color: ORANGE_D, bold: true},
    {text: 'Rocket — 1.623 req/s', color: INK, bold: false},
    {text: 'Beego (Go) — 1.596 req/s', color: INK, bold: false},
    {text: 'Rails — 253 req/s', color: INK, bold: false},
    {text: 'Django — 183 req/s', color: INK, bold: false},
    {text: 'Laravel PHP — 97 req/s · median 1.995 ms · RAM 481 MB', color: RED, bold: true},
  ];

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill>
        <div style={{position: 'absolute', top: 210, left: 60, right: 60}}>
          <Headline
            frame={frame}
            size={62}
            parts={[
              {t: 'Benchmark', k: 'ink'},
              {t: 'resmi Laravel', k: 'bar'},
            ]}
          />
        </div>

        {/* Big 18x hero */}
        <div
          style={{
            position: 'absolute',
            top: 340,
            left: 60,
            right: 60,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 23, color: MUT, letterSpacing: 2}}>
            RUST VS PHP
          </div>
          {frame >= x18F - 2 && (
            <div
              style={{
                fontFamily: 'Pop',
                fontWeight: 900,
                fontSize: 148,
                color: ORANGE,
                lineHeight: 0.95,
                letterSpacing: -3,
                transform: `scale(${0.7 + 0.3 * x18P}) translateX(${x18Sh}px)`,
                opacity: Math.min(1, x18P * 1.4),
              }}
            >
              18×
            </div>
          )}
        </div>

        {/* Chart card */}
        <div
          style={{
            position: 'absolute',
            top: 545,
            left: 100,
            width: 880,
            ...CARD_STYLE,
            padding: '24px 30px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            transform: `scale(${0.94 + 0.06 * chartP})`,
            opacity: chartP,
          }}
        >
          <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 23, color: MUT, letterSpacing: 1.5}}>
            REQUEST / DETIK · K6
          </div>

          {/* PHP row */}
          <div style={{display: 'flex', alignItems: 'center', gap: 18, transform: `scale(${phpPulse})`}}>
            <div style={{width: 110, fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: INK}}>PHP</div>
            <div
              style={{
                flex: 1,
                height: 28,
                background: CARD2,
                borderRadius: 9,
                border: `2px solid ${INK}`,
                overflow: 'hidden',
              }}
            >
              <div style={{width: '5.5%', height: '100%', background: INK}} />
            </div>
            <div style={{width: 185, textAlign: 'right', fontFamily: 'Mono', fontWeight: 700, fontSize: 27, color: INK}}>
              97 req/s
            </div>
          </div>

          {/* Rust row */}
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{width: 110, fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: INK}}>Rust</div>
            <div
              style={{
                flex: 1,
                height: 28,
                background: CARD2,
                borderRadius: 9,
                border: `2px solid ${INK}`,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${rustBarPct}%`,
                  height: '100%',
                  background: ORANGE,
                  borderRight: rustBarPct > 2 && rustBarPct < 99.5 ? `2px solid ${INK}` : 'none',
                }}
              />
            </div>
            <div style={{width: 185, textAlign: 'right', fontFamily: 'Mono', fontWeight: 700, fontSize: 27, color: INK}}>
              {`${fmtID(rustReq)} req/s`}
            </div>
          </div>
        </div>

        {/* Table card */}
        {frame >= rustSlamF - 2 && (
          <div
            style={{
              position: 'absolute',
              top: 805,
              left: 100,
              width: 880,
              ...CARD_STYLE,
              padding: '20px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              opacity: tableP,
              transform: `translateY(${(1 - tableP) * 18}px)`,
            }}
          >
            {tableRows.map((r, i) => {
              const rp = spr(frame, rustSlamF + i * 6, 12, 190);
              return (
                <div
                  key={r.text}
                  style={{
                    fontFamily: 'Mono',
                    fontWeight: r.bold ? 700 : 400,
                    fontSize: 23,
                    color: r.color,
                    lineHeight: 1.35,
                    opacity: rp,
                    transform: `translateX(${(1 - rp) * 16}px)`,
                  }}
                >
                  {r.text}
                </div>
              );
            })}
          </div>
        )}

        {/* Footnote pill */}
        {frame >= rustSlamF + 18 && (
          <div
            style={{
              position: 'absolute',
              top: 1105,
              left: 60,
              right: 60,
              display: 'flex',
              justifyContent: 'center',
              opacity: lin(frame, rustSlamF + 18, rustSlamF + 30),
            }}
          >
            <div
              style={{
                background: CARD,
                border: `2px solid ${INK}`,
                borderRadius: 999,
                padding: '10px 24px',
                boxShadow: PILL_SHADOW,
                fontFamily: 'Mono',
                fontWeight: 700,
                fontSize: 22,
                color: INK,
              }}
            >
              BENCHMARK RESMI LARAVEL · SERVER 4 GB + MYSQL
            </div>
          </div>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 7 (V11 LATENCY, V12 RESOURCE) ---------------- */
const Scene7: React.FC = () => {
  const frame = useCurrentFrame();
  const segStart = cues.bounds[5];
  const dur = fr(cues.bounds[6] - segStart);
  const latF = fr(cues.ev.lat_in - segStart);
  const cpuF = fr(cues.ev.cpu_in - segStart);
  const ramF = fr(cues.ev.ram_in - segStart);
  const murahF = fr(cues.ev.murah_in - segStart);

  const inV11 = frame < cpuF;
  const latCardP = spr(frame, 8, 11, 180);
  const miripDelay = latF + fr(0.4);
  const miripF = frame - miripDelay;
  const miripP = spr(frame, miripDelay, 8, 250, 0.6);
  const miripScale = 2.2 - 1.2 * miripP;
  const miripSh = shake(miripF, 7);

  // V12 resource bars
  const f12 = frame - cpuF;
  const cpuCardP = spr(f12, 0, 11, 180);
  const cpuT = lin(frame, cpuF, cpuF + 45, 0, 1, Easing.out(Easing.cubic));
  const rustCpu = (cpuT * 4.2).toFixed(1).replace('.', ',');
  const phpCpu = (cpuT * 52.4).toFixed(1).replace('.', ',');

  const ramCardP = spr(frame, ramF, 11, 180);
  const ramT = lin(frame, ramF, ramF + 45, 0, 1, Easing.out(Easing.cubic));
  const rustRam = Math.round(ramT * 16);
  const phpRam = Math.round(ramT * 134);

  const murahP = spr(frame, murahF, 11, 180);

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill>
        {/* V11 LATENCY */}
        {inV11 && (
          <AbsoluteFill>
            <div style={{position: 'absolute', top: 220, left: 60, right: 60}}>
              <Headline
                frame={frame}
                size={64}
                parts={[
                  {t: 'Tapi', k: 'ink'},
                  {t: 'jujur-jujuran', k: 'serifMuted'},
                ]}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                top: 470,
                left: 100,
                width: 880,
                ...CARD_STYLE,
                padding: 36,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 18,
                transform: `scale(${0.92 + 0.08 * latCardP})`,
                opacity: latCardP,
              }}
            >
              <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 24, color: MUT, letterSpacing: 1.5}}>
                LATENCY · BEBAN NORMAL 50 REQ/S
              </div>
              <div
                style={{
                  fontFamily: 'Pop',
                  fontWeight: 900,
                  fontSize: 96,
                  color: INK,
                  letterSpacing: -2,
                  lineHeight: 1.05,
                }}
              >
                58–78 ms
              </div>
              <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 27, color: INK}}>
                semua framework mirip-mirip aja
              </div>

              {frame >= miripDelay && (
                <div
                  style={{
                    position: 'absolute',
                    top: -24,
                    right: -18,
                    zIndex: 10,
                    background: GREEN,
                    color: '#FFFFFF',
                    fontFamily: 'Pop',
                    fontWeight: 900,
                    fontSize: 40,
                    letterSpacing: -0.5,
                    border: `2.5px solid ${INK}`,
                    borderRadius: 14,
                    padding: '10px 22px',
                    boxShadow: '5px 5px 0 rgba(23,20,15,1)',
                    transform: `rotate(-6deg) scale(${miripScale}) translateX(${miripSh}px)`,
                    whiteSpace: 'nowrap',
                  }}
                >
                  MIRIP!
                </div>
              )}
            </div>
          </AbsoluteFill>
        )}

        {/* V12 RESOURCE */}
        {!inV11 && (
          <AbsoluteFill>
            {/* Card CPU */}
            <div
              style={{
                position: 'absolute',
                top: 400,
                left: 100,
                width: 880,
                ...CARD_STYLE,
                padding: '26px 32px',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                transform: `scale(${0.94 + 0.06 * cpuCardP})`,
                opacity: cpuCardP,
              }}
            >
              <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 23, color: MUT, letterSpacing: 1.5}}>
                CPU · BEBAN NORMAL
              </div>
              {[
                {label: 'Rust', pct: 8 * cpuT, val: `${rustCpu}%`, color: ORANGE},
                {label: 'PHP', pct: 100 * cpuT, val: `${phpCpu}%`, color: INK},
              ].map((r) => (
                <div key={r.label} style={{display: 'flex', alignItems: 'center', gap: 18}}>
                  <div style={{width: 110, fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: INK}}>
                    {r.label}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      height: 28,
                      background: CARD2,
                      borderRadius: 9,
                      border: `2px solid ${INK}`,
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{width: `${r.pct}%`, height: '100%', background: r.color}} />
                  </div>
                  <div style={{width: 130, textAlign: 'right', fontFamily: 'Mono', fontWeight: 700, fontSize: 27, color: INK}}>
                    {r.val}
                  </div>
                </div>
              ))}
            </div>

            {/* Card RAM */}
            {frame >= ramF - 2 && (
              <div
                style={{
                  position: 'absolute',
                  top: 660,
                  left: 100,
                  width: 880,
                  ...CARD_STYLE,
                  padding: '26px 32px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                  transform: `scale(${0.94 + 0.06 * ramCardP})`,
                  opacity: ramCardP,
                }}
              >
                <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 23, color: MUT, letterSpacing: 1.5}}>
                  RAM · BEBAN NORMAL
                </div>
                {[
                  {label: 'Rust', pct: 12 * ramT, val: `${rustRam} MB`, color: ORANGE},
                  {label: 'PHP', pct: 100 * ramT, val: `${phpRam} MB`, color: INK},
                ].map((r) => (
                  <div key={r.label} style={{display: 'flex', alignItems: 'center', gap: 18}}>
                    <div style={{width: 110, fontFamily: 'Pop', fontWeight: 900, fontSize: 34, color: INK}}>
                      {r.label}
                    </div>
                    <div
                      style={{
                        flex: 1,
                        height: 28,
                        background: CARD2,
                        borderRadius: 9,
                        border: `2px solid ${INK}`,
                        overflow: 'hidden',
                      }}
                    >
                      <div style={{width: `${r.pct}%`, height: '100%', background: r.color}} />
                    </div>
                    <div style={{width: 130, textAlign: 'right', fontFamily: 'Mono', fontWeight: 700, fontSize: 27, color: INK}}>
                      {r.val}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Murah headline */}
            {frame >= murahF - 2 && (
              <div
                style={{
                  position: 'absolute',
                  top: 955,
                  left: 60,
                  right: 60,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14,
                  opacity: murahP,
                }}
              >
                <Headline
                  frame={frame - murahF}
                  size={50}
                  parts={[
                    {t: 'Biaya server', k: 'ink'},
                    {t: 'jauh lebih murah', k: 'bar'},
                  ]}
                />
                <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 25, color: MUT}}>
                  dan tahan lonjakan traffic
                </div>
              </div>
            )}
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 8 (V13 BARENG, V14 CLOSING) ---------------- */
const Scene8: React.FC = () => {
  const frame = useCurrentFrame();
  const segStart = cues.bounds[6];
  const dur = fr(cues.dur - segStart);
  const verdictF = fr(cues.ev.verdict_in - segStart);
  const nggakF = verdictF + fr(1.05);
  const fwF = fr(cues.ev.fw_chips - segStart);
  const stableF = fr(cues.ev.stable_in - segStart);
  const questionF = fr(cues.ev.question_in - segStart);
  const komenF = fr(cues.ev.cta_komen - segStart);
  const simpanF = fr(cues.ev.cta_simpan - segStart);
  const followF = fr(cues.ev.cta_follow - segStart);

  // Part A fades out over 12 frames into questionF
  const partAOp = frame < questionF - 12 ? 1 : lin(frame, questionF - 12, questionF, 1, 0, Easing.linear);
  const nggakP = spr(frame, nggakF, 8, 260, 0.65);
  const nggakSh = shake(frame - nggakF, 14);
  const bob = Math.sin(frame * 0.14) * 7;
  const fwP = spr(frame, fwF, 11, 180);
  const stableP = spr(frame, stableF, 11, 185);

  // Part B (V14 Closing)
  const inV14 = frame >= questionF;
  const f14 = frame - questionF;
  const closeCardP = spr(f14, 0, 11, 180);
  const pulse = (at: number, len = 21) => {
    const p = (frame - at) / len;
    return p >= 0 && p <= 1 ? Math.sin(p * Math.PI) : 0;
  };
  const komenPulse = pulse(komenF);
  const simpanPulse = pulse(simpanF);
  const followPulse = pulse(followF);
  const blinkOn = Math.floor(frame / 15) % 2 === 0;
  const pollPills = [
    {label: 'TIM RUST', bg: ORANGE, fg: '#FFFFFF'},
    {label: 'TIM GO', bg: INK, fg: '#FFFFFF'},
    {label: 'TETAP PHP', bg: CARD, fg: INK},
  ];

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill>
        {/* V13 BARENG */}
        {partAOp > 0 && (
          <AbsoluteFill style={{opacity: partAOp}}>
            <div style={{position: 'absolute', top: 215, left: 60, right: 60}}>
              <Headline
                frame={frame}
                size={64}
                parts={[
                  {t: 'Laravel PHP', k: 'ink'},
                  {t: 'mati?', k: 'ink'},
                ]}
              />
            </div>

            {frame >= nggakF - 2 && (
              <div
                style={{
                  position: 'absolute',
                  top: 350,
                  left: 60,
                  right: 60,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 24,
                  transform: `scale(${0.7 + 0.3 * nggakP}) translateX(${nggakSh}px)`,
                  opacity: Math.min(1, nggakP * 1.4),
                }}
              >
                <span
                  style={{
                    fontFamily: 'Pop',
                    fontWeight: 900,
                    fontSize: 165,
                    color: ORANGE,
                    letterSpacing: -4,
                    lineHeight: 0.95,
                  }}
                >
                  NGGAK.
                </span>
                <div style={{transform: `translateY(${bob}px)`}}>
                  <ElephantIcon width={110} height={92} />
                </div>
              </div>
            )}

            {frame >= fwF - 2 && (
              <div
                style={{
                  position: 'absolute',
                  top: 600,
                  left: 60,
                  right: 60,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 18,
                  transform: `scale(${0.9 + 0.1 * fwP})`,
                  opacity: fwP,
                }}
              >
                {/* PHP */}
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
                  <Tile bg={LILAC} size={140} radius={26}>
                    <ElephantIcon width={94} height={78} />
                  </Tile>
                  <div
                    style={{
                      background: CARD,
                      color: INK,
                      fontFamily: 'Mono',
                      fontWeight: 700,
                      fontSize: 22,
                      padding: '6px 20px',
                      borderRadius: 999,
                      border: `2px solid ${INK}`,
                      boxShadow: PILL_SHADOW,
                    }}
                  >
                    PHP
                  </div>
                </div>

                {/* Check 1 */}
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 999,
                    background: GREEN,
                    border: `2px solid ${INK}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 42,
                  }}
                >
                  <CheckIcon size={22} color="#FFFFFF" strokeWidth={3.5} />
                </div>

                {/* RUST */}
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
                  <Tile bg={PEACH} size={140} radius={26}>
                    <CrabIcon width={94} height={78} />
                  </Tile>
                  <div
                    style={{
                      background: ORANGE,
                      color: '#FFFFFF',
                      fontFamily: 'Mono',
                      fontWeight: 700,
                      fontSize: 22,
                      padding: '6px 20px',
                      borderRadius: 999,
                      border: `2px solid ${INK}`,
                      boxShadow: PILL_SHADOW,
                    }}
                  >
                    RUST
                  </div>
                </div>

                {/* Check 2 */}
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 999,
                    background: GREEN,
                    border: `2px solid ${INK}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 42,
                  }}
                >
                  <CheckIcon size={22} color="#FFFFFF" strokeWidth={3.5} />
                </div>

                {/* GO */}
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
                  <GoTile size={140} textSize={62} radius={26} />
                  <div
                    style={{
                      background: INK,
                      color: '#FFFFFF',
                      fontFamily: 'Mono',
                      fontWeight: 700,
                      fontSize: 22,
                      padding: '6px 20px',
                      borderRadius: 999,
                      border: `2px solid ${INK}`,
                      boxShadow: PILL_SHADOW,
                    }}
                  >
                    GO
                  </div>
                </div>
              </div>
            )}

            {frame >= fwF + 12 && (
              <div
                style={{
                  position: 'absolute',
                  top: 870,
                  left: 60,
                  right: 60,
                  display: 'flex',
                  justifyContent: 'center',
                  opacity: lin(frame, fwF + 12, fwF + 26),
                }}
              >
                <div
                  style={{
                    background: GREEN_BG,
                    color: GREEN_TX,
                    border: `2px solid ${GREEN_TX}`,
                    borderRadius: 999,
                    padding: '12px 26px',
                    boxShadow: PILL_SHADOW,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 24,
                  }}
                >
                  <CheckIcon size={22} color={GREEN_TX} strokeWidth={3.5} />
                  <span>DIKEMBANGKAN BARENGAN — RILIS MINGGUAN PHP TETAP JALAN</span>
                </div>
              </div>
            )}

            {frame >= stableF - 2 && (
              <div
                style={{
                  position: 'absolute',
                  top: 980,
                  left: 60,
                  right: 60,
                  display: 'flex',
                  justifyContent: 'center',
                  transform: `scale(${0.86 + 0.14 * stableP})`,
                  opacity: stableP,
                }}
              >
                <div
                  style={{
                    background: AMBER,
                    color: INK,
                    border: `2.5px solid ${INK}`,
                    borderRadius: 999,
                    padding: '14px 32px',
                    boxShadow: PILL_SHADOW,
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 26,
                  }}
                >
                  STABLE ±6–8 MINGGU LAGI · AWAL 2027
                </div>
              </div>
            )}
          </AbsoluteFill>
        )}

        {/* V14 CLOSING */}
        {inV14 && (
          <AbsoluteFill>
            <div style={{position: 'absolute', top: 215, left: 60, right: 60}}>
              <Headline
                frame={f14}
                size={58}
                parts={[
                  {t: 'Tim Rust,', k: 'ink'},
                  {t: 'Tim Go,', k: 'ink'},
                  {t: 'atau PHP?', k: 'serifMuted'},
                ]}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                top: 410,
                left: 100,
                width: 880,
                ...CARD_STYLE,
                padding: 36,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 24,
                transform: `scale(${0.92 + 0.08 * closeCardP})`,
                opacity: closeCardP,
              }}
            >
              {/* DIBEDAH_ wordmark */}
              <div style={{display: 'flex', alignItems: 'center'}}>
                <span
                  style={{
                    fontFamily: 'Pop',
                    fontWeight: 900,
                    fontSize: 84,
                    color: INK,
                    letterSpacing: -1,
                    lineHeight: 1,
                  }}
                >
                  DIBEDAH
                </span>
                <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 84, color: ORANGE, lineHeight: 1}}>
                  _
                </span>
                <div
                  style={{
                    width: 34,
                    height: 68,
                    background: ORANGE,
                    marginLeft: 8,
                    opacity: blinkOn ? 1 : 0,
                  }}
                />
              </div>

              <div
                style={{
                  fontFamily: 'Pop',
                  fontWeight: 900,
                  fontSize: 54,
                  color: INK,
                  letterSpacing: -1,
                  lineHeight: 1.05,
                  textAlign: 'center',
                }}
              >
                Lo tim mana?
              </div>

              {/* Three pills row */}
              <div style={{display: 'flex', justifyContent: 'center', gap: 18}}>
                {pollPills.map((p, i) => {
                  const pp = spr(f14, fr(0.2) + i * 8, 9, 210);
                  return (
                    <div
                      key={p.label}
                      style={{
                        background: p.bg,
                        color: p.fg,
                        fontFamily: 'Pop',
                        fontWeight: 900,
                        fontSize: 30,
                        borderRadius: 999,
                        padding: '14px 28px',
                        border: `2.5px solid ${INK}`,
                        boxShadow: PILL_SHADOW,
                        transform: `scale(${pp})`,
                        opacity: pp,
                      }}
                    >
                      {p.label}
                    </div>
                  );
                })}
              </div>

              {/* Fake comment pill */}
              <div
                style={{
                  width: '100%',
                  background: komenPulse > 0.4 ? PEACH : CARD2,
                  border: `${2 + Math.round(komenPulse * 1.5)}px solid ${komenPulse > 0.4 ? ORANGE : INK}`,
                  borderRadius: 999,
                  padding: '18px 28px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  boxSizing: 'border-box',
                  transform: `scale(${1 + 0.045 * komenPulse})`,
                  boxShadow: komenPulse > 0.05 ? PILL_SHADOW : 'none',
                }}
              >
                <ChatBubbleIcon size={28} color={komenPulse > 0.4 ? ORANGE : MUT} />
                <span style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 26, color: komenPulse > 0.4 ? INK : MUT}}>
                  tulis di komentar...
                </span>
              </div>

              {/* Buttons row */}
              <div style={{display: 'flex', justifyContent: 'center', gap: 22, marginTop: 4}}>
                <div
                  style={{
                    background: simpanPulse > 0.4 ? AMBER : CARD,
                    color: INK,
                    fontFamily: 'Pop',
                    fontWeight: 900,
                    fontSize: 32,
                    borderRadius: 999,
                    padding: '16px 44px',
                    border: `2.5px solid ${INK}`,
                    boxShadow: '5px 5px 0 rgba(23,20,15,1)',
                    transform: `scale(${1 + 0.09 * simpanPulse})`,
                  }}
                >
                  Simpan
                </div>
                <div
                  style={{
                    background: ORANGE,
                    color: '#FFFFFF',
                    fontFamily: 'Pop',
                    fontWeight: 900,
                    fontSize: 32,
                    borderRadius: 999,
                    padding: '16px 44px',
                    border: `2.5px solid ${INK}`,
                    boxShadow: `${5 + followPulse * 5}px ${5 + followPulse * 5}px 0 rgba(23,20,15,1)`,
                    transform: `scale(${1 + 0.09 * followPulse})`,
                  }}
                >
                  + Follow
                </div>
              </div>

              {/* Flanking mascots */}
              <div
                style={{
                  position: 'absolute',
                  left: -34,
                  bottom: -52,
                  transform: `translateY(${bob}px) rotate(-6deg)`,
                }}
              >
                <ElephantIcon width={132} height={110} />
              </div>
              <div
                style={{
                  position: 'absolute',
                  right: -34,
                  bottom: -52,
                  transform: `translateY(${-bob}px) rotate(6deg)`,
                }}
              >
                <CrabIcon width={132} height={110} />
              </div>
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- WIPES ---------------- */
export const Wipes: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = [
    [ORANGE, BG],
    [INK, ORANGE],
    [BG, INK],
    [ORANGE_D, BG],
    [INK, BG],
    [ORANGE, INK],
    [BG, ORANGE],
  ];
  return (
    <>
      {cues.bounds.map((bt, i) => {
        const b = fr(bt);
        const panel = (lag: number, color: string, z: number) => {
          const f = frame - lag;
          if (f < b - 9 || f > b + 9) return null;
          const y =
            f < b
              ? interpolate(f, [b - 9, b], [H, 0], {...clampO, easing: Easing.out(Easing.cubic)})
              : interpolate(f, [b, b + 9], [0, -H], {...clampO, easing: Easing.in(Easing.cubic)});
          return (
            <div
              key={`${i}-${z}`}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: W,
                height: H,
                background: color,
                transform: `translateY(${y}px)`,
                zIndex: z,
              }}
            />
          );
        };
        const c = palette[i % palette.length];
        return (
          <React.Fragment key={i}>
            {panel(3, c[1], 5)}
            {panel(0, c[0], 6)}
          </React.Fragment>
        );
      })}
    </>
  );
};

/* ---------------- MAIN ---------------- */
export const Main: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const bs = cues.bounds.map(fr);
  const total = fr(cues.dur);
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8] as React.FC[];
  const starts = [0, ...bs];
  const ends = [...bs, total];

  return (
    <AbsoluteFill style={{background: BG}}>
      <Audio src={staticFile('mix.wav')} />
      <Bg />
      {scenes.map((S, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={ends[i] - starts[i]}>
          <S />
        </Sequence>
      ))}
      <TopBar frame={frame} />
      <Captions frame={frame} />
      <Wipes />
      <AbsoluteFill
        style={{
          background: BG,
          opacity: lin(frame, total - 14, total),
          zIndex: 20,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
