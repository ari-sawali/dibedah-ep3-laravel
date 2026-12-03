import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  random,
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

export const spr = (frame: number, delay = 0, damping = 11, stiffness = 170) =>
  spring({frame: Math.max(0, frame - delay), fps: FPS, config: {damping, stiffness, mass: 0.7}});

export const lin = (
  frame: number,
  a: number,
  b: number,
  from = 0,
  to = 1,
  easing = Easing.inOut(Easing.cubic),
) => interpolate(frame, [a, b], [from, to], {...clampO, easing});

export const shake = (f: number, amp = 14) =>
  f >= 0 && f < 14 ? (Math.sin(f * 2.4) * (14 - f)) / 14 * amp : 0;

export const squash = (f: number) => {
  const k = Math.max(0, 1 - f / 10) * Math.cos(f * 0.9);
  return {sx: 1 + 0.25 * k, sy: 1 - 0.25 * k};
};

/* ---------------- LIGHT WARM EDITORIAL PALETTE ---------------- */
const CREAM = '#F6F0E2';
const CARD = '#FFFDF6';
const CARD2 = '#FBF6EA';
const INK = '#16130E';
const ORANGE = '#E85D1F';
const ORANGE_D = '#C24E12';
const AMBER = '#F5A623';
const LINE = '#E4D8BE';
const MUT = '#7A7263';
const RED = '#D92B1F';
const GREEN = '#1F9D55';
const PHP = '#2E2A26';
const CODE = '#1D1A16';

const CARD_SHADOW = '0 12px 32px rgba(22, 19, 14, 0.07)';
const fmtID = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([
      new FontFace('Pop', `url(${staticFile('pop-900.woff2')})`, {weight: '900'}).load(),
      new FontFace('Pop', `url(${staticFile('pop-600.woff2')})`, {weight: '600'}).load(),
      new FontFace('Mono', `url(${staticFile('mono-700.woff2')})`, {weight: '700'}).load(),
      new FontFace('Mono', `url(${staticFile('mono-400.woff2')})`, {weight: '400'}).load(),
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

export const KineticWords: React.FC<{
  text: string;
  frame: number;
  delay?: number;
  size: number;
  color: string;
  stagger?: number;
  align?: string;
}> = ({text, frame, delay = 0, size, color, stagger = 3, align = 'center'}) => (
  <div
    style={{
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: align === 'left' ? 'flex-start' : 'center',
      gap: size * 0.25,
      fontFamily: 'Pop',
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1.05,
      color,
    }}
  >
    {text.split(' ').map((w, i) => {
      const p = spr(frame, delay + i * stagger, 10, 190);
      return (
        <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.12}}>
          <span
            style={{
              display: 'inline-block',
              transform: `translateY(${(1 - p) * 115}%) rotate(${(1 - p) * 5}deg)`,
            }}
          >
            {w}
          </span>
        </span>
      );
    })}
  </div>
);

const Cam: React.FC<{frame: number; dur: number; depth?: number; children: React.ReactNode}> = ({
  frame,
  dur,
  depth = 0.35,
  children,
}) => {
  const t = lin(frame, 0, dur, 0, 1, Easing.linear);
  return (
    <AbsoluteFill
      style={{
        transform: `scale(${1 + 0.05 * depth * t}) translate(${-30 * depth * t}px, ${-14 * depth * t}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/* ---------------- FLAT ANIMAL ICONOGRAPHY ---------------- */
const ElephantIcon: React.FC<{width?: number; height?: number; style?: React.CSSProperties}> = ({
  width = 210,
  height = 175,
  style,
}) => (
  <svg width={width} height={height} viewBox="0 0 240 200" style={style}>
    {/* tail */}
    <path d="M 36 108 Q 20 116 18 134" fill="none" stroke={PHP} strokeWidth={8} strokeLinecap="round" />
    {/* legs */}
    <rect x={54} y={134} width={28} height={46} rx={12} fill={PHP} />
    <rect x={114} y={134} width={28} height={46} rx={12} fill={PHP} />
    {/* body */}
    <ellipse cx={98} cy={112} rx={62} ry={46} fill={PHP} />
    {/* head */}
    <circle cx={158} cy={84} r={38} fill={PHP} />
    {/* darker ear segment */}
    <path d="M 136 56 A 26 30 0 1 0 136 114 Z" fill={INK} opacity={0.85} />
    {/* trunk: down then curling up at tip */}
    <path
      d="M 186 90 C 214 96, 204 148, 224 134"
      fill="none"
      stroke={PHP}
      strokeWidth={18}
      strokeLinecap="round"
    />
    {/* eye */}
    <circle cx={168} cy={74} r={5.5} fill={CREAM} />
  </svg>
);

const CrabIcon: React.FC<{width?: number; height?: number; style?: React.CSSProperties}> = ({
  width = 210,
  height = 175,
  style,
}) => (
  <svg width={width} height={height} viewBox="0 0 240 200" style={style}>
    {/* 3 bent legs per side */}
    <path
      d="M 74 122 L 42 126 L 28 148 M 78 136 L 46 146 L 36 170 M 88 146 L 62 162 L 56 184"
      fill="none"
      stroke={ORANGE}
      strokeWidth={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 166 122 L 198 126 L 212 148 M 162 136 L 194 146 L 204 170 M 152 146 L 178 162 L 184 184"
      fill="none"
      stroke={ORANGE}
      strokeWidth={10}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* claw arms */}
    <path d="M 76 106 Q 56 90 56 70" fill="none" stroke={ORANGE} strokeWidth={11} strokeLinecap="round" />
    <path d="M 164 106 Q 184 90 184 70" fill="none" stroke={ORANGE} strokeWidth={11} strokeLinecap="round" />
    {/* left & right claws: circle with wedge notch */}
    <path d="M 56 54 L 79 48 A 24 24 0 1 1 58 30 Z" fill={ORANGE} />
    <path d="M 184 54 L 182 30 A 24 24 0 1 1 161 48 Z" fill={ORANGE} />
    {/* eye stalks + dots */}
    <line x1={100} y1={90} x2={92} y2={66} stroke={ORANGE} strokeWidth={9} strokeLinecap="round" />
    <circle cx={92} cy={63} r={9} fill={ORANGE} />
    <circle cx={92} cy={63} r={4.5} fill={INK} />
    <line x1={140} y1={90} x2={148} y2={66} stroke={ORANGE} strokeWidth={9} strokeLinecap="round" />
    <circle cx={148} cy={63} r={9} fill={ORANGE} />
    <circle cx={148} cy={63} r={4.5} fill={INK} />
    {/* wide oval body */}
    <ellipse cx={120} cy={122} rx={58} ry={37} fill={ORANGE} />
  </svg>
);

/* ---------------- CODE PANEL ---------------- */
type CodeToken = {text: string; color?: string; bold?: boolean};
type CodeLine = {tokens: CodeToken[]};

const CodePanel: React.FC<{
  title: string;
  lines: CodeLine[];
  frame: number;
  delay?: number;
  stagger?: number;
  width?: number;
  borderColor?: string;
  children?: React.ReactNode;
}> = ({title, lines, frame, delay = 0, stagger = 10, width = 840, borderColor = CODE, children}) => {
  const panelP = spr(frame, delay, 11, 180);
  return (
    <div
      style={{
        width,
        background: CODE,
        border: `2px solid ${borderColor}`,
        borderRadius: 24,
        overflow: 'hidden',
        boxShadow: '0 18px 44px rgba(22, 19, 14, 0.16)',
        transform: `scale(${0.93 + 0.07 * panelP}) translateY(${(1 - panelP) * 28}px)`,
        opacity: panelP,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '16px 24px',
          background: '#16130F',
          borderBottom: '1px solid rgba(246, 240, 226, 0.1)',
        }}
      >
        <div style={{width: 14, height: 14, borderRadius: 99, background: RED}} />
        <div style={{width: 14, height: 14, borderRadius: 99, background: AMBER}} />
        <div style={{width: 14, height: 14, borderRadius: 99, background: GREEN}} />
        <div style={{fontFamily: 'Mono', fontWeight: 400, fontSize: 24, color: MUT, marginLeft: 10}}>
          {title}
        </div>
      </div>

      <div style={{padding: '26px 30px 30px'}}>
        {lines.map((line, i) => {
          const lp = spr(frame, delay + 6 + i * stagger, 12, 185);
          return (
            <div
              key={i}
              style={{
                fontFamily: 'Mono',
                fontSize: 29,
                lineHeight: 1.45,
                color: CREAM,
                marginBottom: i < lines.length - 1 ? 10 : 0,
                transform: `translateX(${(1 - lp) * 24}px)`,
                opacity: lp,
              }}
            >
              {line.tokens.map((tok, j) => (
                <span
                  key={j}
                  style={{
                    color: tok.color ?? CREAM,
                    fontWeight: tok.bold ? 700 : 400,
                  }}
                >
                  {tok.text}
                </span>
              ))}
            </div>
          );
        })}
        {children}
      </div>
    </div>
  );
};

/* ---------------- BG, HEADER, CAPTIONS ---------------- */
const Bg: React.FC<{frame: number}> = ({frame}) => {
  const blobs = [
    {bx: 180, by: 360, r: 320, dx: 46, dy: 34, sp: 0.012, op: 0.065},
    {bx: 920, by: 880, r: 380, dx: -52, dy: 40, sp: 0.01, op: 0.055},
    {bx: 260, by: 1520, r: 300, dx: 40, dy: -36, sp: 0.014, op: 0.075},
  ];
  const cols = Math.floor(W / 90) + 1;
  const rows = Math.floor(H / 90) + 1;

  return (
    <AbsoluteFill style={{background: CREAM}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {/* large soft drifting orange circles */}
        {blobs.map((b, i) => (
          <circle
            key={`blob-${i}`}
            cx={b.bx + Math.sin(frame * b.sp + i * 2) * b.dx}
            cy={b.by + Math.cos(frame * b.sp * 0.8 + i) * b.dy}
            r={b.r}
            fill={ORANGE}
            opacity={b.op}
          />
        ))}
        {/* subtle dotted grid */}
        {Array.from({length: rows}).map((_, r) =>
          Array.from({length: cols}).map((__, c) => (
            <circle key={`g-${r}-${c}`} cx={c * 90} cy={r * 90} r={2} fill={LINE} />
          )),
        )}
        {/* deterministic floating dots */}
        {Array.from({length: 24}).map((_, i) => {
          const x = random(`dx${i}`) * W;
          const sp = 0.25 + random(`ds${i}`) * 0.75;
          const rad = 2.5 + random(`dr${i}`) * 4.5;
          const y = H - ((frame * sp * 1.4 + random(`dy${i}`) * H) % H);
          const isOrange = random(`dc${i}`) > 0.4;
          return (
            <circle
              key={`dot-${i}`}
              cx={x + Math.sin(frame * 0.035 + i) * 14}
              cy={y}
              r={rad}
              fill={isOrange ? ORANGE : INK}
              opacity={isOrange ? 0.14 : 0.08}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const Header: React.FC<{frame: number}> = ({frame}) => (
  <div
    style={{
      position: 'absolute',
      top: 64,
      left: 60,
      right: 60,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      zIndex: 3,
    }}
  >
    <div style={{display: 'flex', alignItems: 'baseline', fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: INK}}>
      <span>DIBEDAH</span>
      <span style={{color: ORANGE}}>_</span>
      <span
        style={{
          fontFamily: 'Mono',
          fontWeight: 700,
          fontSize: 38,
          color: ORANGE,
          marginLeft: 2,
          opacity: Math.floor(frame / 16) % 2 === 0 ? 1 : 0.15,
        }}
      >
        ▊
      </span>
    </div>
    <div
      style={{
        fontFamily: 'Mono',
        fontWeight: 700,
        fontSize: 25,
        color: CREAM,
        background: INK,
        borderRadius: 999,
        padding: '10px 22px',
      }}
    >
      EP.03 · LARAVEL RUST &amp; GO
    </div>
  </div>
);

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
          background: 'rgba(22, 19, 14, 0.96)',
          borderRadius: 22,
          padding: '20px 34px',
          boxShadow: '0 14px 32px rgba(22, 19, 14, 0.18)',
          transform: `scale(${0.92 + 0.08 * p})`,
          opacity: p,
        }}
      >
        <div
          style={{
            fontFamily: 'Pop',
            fontWeight: 600,
            fontSize: 46,
            color: CREAM,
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

/* ---------------- SCENE 1 — HOOK ---------------- */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = fr(cues.bounds[0]);
  const rustF = fr(cues.ev.rust_in);
  const goF = fr(cues.ev.go_in);
  const stampF = fr(cues.ev.stamp_otwell);
  const x18F = fr(cues.ev.x18_slam);

  const rustP = spr(frame, rustF, 9, 210);
  const goP = spr(frame, goF, 9, 210);
  const mascotP = spr(frame, Math.max(4, rustF - 6), 10, 185);
  const stampP = spr(frame, stampF, 8, 175);
  const x18P = spr(frame, x18F, 8, 210);

  const rustSq = frame >= rustF ? squash(frame - rustF) : {sx: 1, sy: 1};
  const goSq = frame >= goF ? squash(frame - goF) : {sx: 1, sy: 1};
  const ringP = lin(frame, stampF, stampF + 24, 0, 1, Easing.out(Easing.cubic));
  const bob = Math.sin(frame * 0.12) * 5;

  const scShake =
    shake(frame - rustF, 10) +
    shake(frame - goF, 10) +
    shake(frame - stampF, 12) +
    shake(frame - x18F, 15);

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill style={{transform: `translate(${scShake}px, ${scShake * 0.4}px)`}}>
        <div style={{position: 'absolute', top: 240, left: 60, right: 60}}>
          <KineticWords text="LARAVEL SEKARANG RILIS DI" frame={frame} delay={4} size={56} color={INK} />
        </div>

        {/* Mascots facing each other */}
        <div
          style={{
            position: 'absolute',
            top: 432,
            left: 140,
            right: 140,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              transform: `scale(${mascotP}) translateY(${bob}px)`,
              opacity: mascotP,
            }}
          >
            <ElephantIcon width={196} height={164} />
          </div>
          <div
            style={{
              fontFamily: 'Mono',
              fontWeight: 700,
              fontSize: 28,
              color: MUT,
              background: CARD,
              border: `2px solid ${LINE}`,
              borderRadius: 999,
              padding: '8px 20px',
              transform: `scale(${mascotP})`,
              opacity: mascotP,
            }}
          >
            VS
          </div>
          <div
            style={{
              transform: `scale(${rustP}) translateY(${-bob}px)`,
              opacity: rustP,
            }}
          >
            <CrabIcon width={196} height={164} />
          </div>
        </div>

        {/* Two big slam cards */}
        <div
          style={{
            position: 'absolute',
            top: 625,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 32,
          }}
        >
          {frame >= rustF - 2 && (
            <div
              style={{
                background: ORANGE,
                color: CREAM,
                fontFamily: 'Pop',
                fontWeight: 900,
                fontSize: 120,
                lineHeight: 1,
                padding: '22px 44px',
                borderRadius: 28,
                boxShadow: '0 16px 36px rgba(232, 93, 31, 0.28)',
                transform: `scale(${(2.1 - 1.1 * rustP) * rustSq.sx}, ${(2.1 - 1.1 * rustP) * rustSq.sy}) rotate(-2deg)`,
                opacity: Math.min(1, rustP * 2.5),
              }}
            >
              RUST
            </div>
          )}
          {frame >= goF - 2 && (
            <div
              style={{
                background: INK,
                color: CREAM,
                fontFamily: 'Pop',
                fontWeight: 900,
                fontSize: 120,
                lineHeight: 1,
                padding: '22px 48px',
                borderRadius: 28,
                boxShadow: '0 16px 36px rgba(22, 19, 14, 0.22)',
                transform: `scale(${(2.1 - 1.1 * goP) * goSq.sx}, ${(2.1 - 1.1 * goP) * goSq.sy}) rotate(2deg)`,
                opacity: Math.min(1, goP * 2.5),
              }}
            >
              GO
            </div>
          )}
        </div>

        {/* Official stamp */}
        {frame >= stampF - 2 && (
          <div style={{position: 'absolute', top: 888, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                border: `6px solid ${ORANGE}`,
                borderRadius: 20,
                padding: '16px 34px',
                background: 'rgba(246, 240, 226, 0.92)',
                transform: `scale(${2.2 - 1.2 * stampP}) rotate(-8deg)`,
                opacity: Math.min(1, stampP * 2.2),
              }}
            >
              <div
                style={{
                  fontFamily: 'Pop',
                  fontWeight: 900,
                  fontSize: 42,
                  color: ORANGE,
                  letterSpacing: 1,
                  whiteSpace: 'nowrap',
                }}
              >
                RESMI ✓ DARI TAYLOR OTWELL
              </div>
            </div>
          </div>
        )}
        {frame >= stampF && (
          <svg style={{position: 'absolute', left: 540, top: 938, overflow: 'visible'}} width={10} height={10}>
            <circle r={40 + ringP * 240} fill="none" stroke={ORANGE} strokeWidth={5} opacity={0.45 * (1 - ringP)} />
          </svg>
        )}

        {/* 18x slam */}
        {frame >= x18F - 6 && (
          <div style={{position: 'absolute', top: 1068, left: 60, right: 60, textAlign: 'center'}}>
            <div
              style={{
                fontFamily: 'Mono',
                fontWeight: 700,
                fontSize: 32,
                color: MUT,
                opacity: lin(frame, x18F - 6, x18F + 2),
              }}
            >
              PHP-nya kalah
            </div>
            {frame >= x18F - 1 && (
              <div
                style={{
                  fontFamily: 'Pop',
                  fontWeight: 900,
                  fontSize: 118,
                  lineHeight: 1.02,
                  color: RED,
                  marginTop: 6,
                  transform: `scale(${2.0 - 1.0 * x18P})`,
                  opacity: Math.min(1, x18P * 2.5),
                }}
              >
                18x LIPAT
              </div>
            )}
          </div>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 2 — RUST INTRO ---------------- */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const s2 = cues.bounds[0];
  const dur = fr(cues.bounds[1] - s2);
  const termF = fr(cues.ev.term_in - s2);
  const compF = fr(cues.ev.compile0 - s2);
  const binF = fr(cues.ev.binary_slam - s2);
  const noIntF = fr(cues.ev.no_interp - s2);

  const compPct = lin(frame, compF, binF, 0, 100, Easing.out(Easing.quad));
  const binP = spr(frame, binF, 8, 200);
  const binSq = frame >= binF ? squash(frame - binF) : {sx: 1, sy: 1};
  const scShake = shake(frame - binF, 12);

  const badges = ['AXUM', 'TOKIO', 'FULL ASYNC'];
  const strikes = ['interpreter', 'boot cycle'];

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill style={{transform: `translateX(${scShake}px)`}}>
        <div style={{position: 'absolute', top: 265, left: 120}}>
          <CodePanel
            title="terminal — laravel"
            frame={frame}
            delay={termF}
            stagger={14}
            width={840}
            borderColor={frame >= binF ? ORANGE : CODE}
            lines={[
              {
                tokens: [
                  {text: '$ ', color: ORANGE, bold: true},
                  {text: 'laravel new app '},
                  {text: '--rust', color: ORANGE, bold: true},
                ],
              },
              {
                tokens: [{text: 'compiling axum · tokio · async runtime', color: MUT}],
              },
            ]}
          >
            {frame >= compF - 8 && (
              <div style={{marginTop: 22, opacity: lin(frame, compF - 8, compF + 4)}}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 24,
                    color: AMBER,
                  }}
                >
                  <span>build release target</span>
                  <span>{Math.round(compPct)}%</span>
                </div>
                <div
                  style={{
                    marginTop: 12,
                    height: 22,
                    borderRadius: 11,
                    background: CARD2,
                    border: `2px solid ${LINE}`,
                    overflow: 'hidden',
                  }}
                >
                  <div style={{height: '100%', width: `${compPct}%`, background: ORANGE, borderRadius: 8}} />
                </div>
              </div>
            )}
          </CodePanel>
        </div>

        {frame >= binF - 2 && (
          <div style={{position: 'absolute', top: 650, left: 120, width: 840, textAlign: 'center'}}>
            <div
              style={{
                display: 'inline-block',
                background: ORANGE,
                color: CREAM,
                fontFamily: 'Pop',
                fontWeight: 900,
                fontSize: 62,
                lineHeight: 1.05,
                padding: '20px 44px',
                borderRadius: 22,
                boxShadow: '0 14px 32px rgba(232, 93, 31, 0.25)',
                transform: `scale(${(1.85 - 0.85 * binP) * binSq.sx}, ${(1.85 - 0.85 * binP) * binSq.sy})`,
                opacity: Math.min(1, binP * 2.5),
              }}
            >
              1 FILE BINARY
            </div>
            <div
              style={{
                fontFamily: 'Mono',
                fontWeight: 700,
                fontSize: 26,
                color: INK,
                marginTop: 14,
                opacity: lin(frame, binF + 8, binF + 22),
              }}
            >
              hasil compile: satu file executable
            </div>
          </div>
        )}

        <div style={{position: 'absolute', top: 882, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22}}>
          {badges.map((b, i) => {
            const bp = spr(frame, termF + 56 + i * 12, 9, 200);
            return (
              <div
                key={b}
                style={{
                  fontFamily: 'Mono',
                  fontWeight: 700,
                  fontSize: 26,
                  color: INK,
                  background: CARD,
                  border: `2px solid ${ORANGE}`,
                  borderRadius: 999,
                  padding: '12px 28px',
                  boxShadow: CARD_SHADOW,
                  transform: `scale(${bp})`,
                  opacity: bp,
                }}
              >
                {b}
              </div>
            );
          })}
        </div>

        <div style={{position: 'absolute', top: 998, left: 130, width: 820, display: 'flex', flexDirection: 'column', gap: 20}}>
          {strikes.map((label, i) => {
            const rp = spr(frame, noIntF + i * 10, 11, 185);
            const lineW = lin(frame, noIntF + 12 + i * 12, noIntF + 28 + i * 12, 0, 100, Easing.out(Easing.cubic));
            return (
              <div
                key={label}
                style={{
                  height: 82,
                  background: CARD,
                  border: `2px solid ${lineW > 5 ? RED : LINE}`,
                  borderRadius: 18,
                  padding: '0 28px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: CARD_SHADOW,
                  transform: `translateY(${(1 - rp) * 28}px)`,
                  opacity: rp,
                }}
              >
                <div style={{position: 'relative', display: 'inline-block'}}>
                  <span style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 32, color: lineW > 60 ? MUT : INK}}>
                    {label}
                  </span>
                  <div
                    style={{
                      position: 'absolute',
                      left: -6,
                      top: '52%',
                      height: 6,
                      width: `${lineW * 1.06}%`,
                      background: RED,
                      borderRadius: 3,
                      transform: 'translateY(-50%)',
                    }}
                  />
                </div>
                <div
                  style={{
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 24,
                    color: CREAM,
                    background: RED,
                    borderRadius: 10,
                    padding: '8px 18px',
                    opacity: lin(frame, noIntF + 16 + i * 12, noIntF + 26 + i * 12),
                  }}
                >
                  NGGAK ADA
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 3 — RUST FITUR ---------------- */
const FEATURES = ['routing', 'ORM', 'queue', 'mail', 'auth', 'session', 'Inertia'];

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const s3 = cues.bounds[1];
  const dur = fr(cues.bounds[2] - s3);
  const chips0 = fr(cues.ev.chips0 - s3);
  const aiF = fr(cues.ev.ai_stat - s3);
  const skillF = fr(cues.ev.skill_badge - s3);

  const aiEndF = aiF + fr(1.6);
  const aiPct = Math.round(lin(frame, aiF, aiEndF, 0, 76, Easing.out(Easing.cubic)));
  const aiPop = spr(frame, aiF, 10, 190);
  const aiDonePulse =
    frame >= aiEndF
      ? 1 + 0.07 * Math.max(0, 1 - (frame - aiEndF) / 14) * Math.sin((frame - aiEndF) * 0.6)
      : 1;
  const skillP = spr(frame, skillF, 10, 185);

  const chipStyle = (i: number): React.CSSProperties => {
    const p = spr(frame, chips0 + Math.round(i * 0.42 * FPS), 9, 200);
    return {
      width: 198,
      height: 118,
      borderRadius: 18,
      background: CARD,
      border: `2px solid ${LINE}`,
      boxShadow: CARD_SHADOW,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      padding: '0 16px',
      boxSizing: 'border-box',
      transform: `scale(${0.45 + 0.55 * p})`,
      opacity: p,
    };
  };

  return (
    <Cam frame={frame} dur={dur}>
      <div style={{position: 'absolute', top: 245, left: 60, right: 60}}>
        <KineticWords text="HAMPIR SETARA LARAVEL PHP" frame={frame} delay={4} size={56} color={INK} />
      </div>

      <div
        style={{
          position: 'absolute',
          top: 416,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <div style={{display: 'flex', justifyContent: 'center', gap: 16}}>
          {FEATURES.slice(0, 4).map((f, i) => (
            <div key={f} style={chipStyle(i)}>
              <div style={{width: 14, height: 14, borderRadius: 7, background: ORANGE, flexShrink: 0}} />
              <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 26, color: INK}}>{f}</div>
            </div>
          ))}
        </div>
        <div style={{display: 'flex', justifyContent: 'center', gap: 16}}>
          {FEATURES.slice(4).map((f, idx) => (
            <div key={f} style={chipStyle(idx + 4)}>
              <div style={{width: 14, height: 14, borderRadius: 7, background: ORANGE, flexShrink: 0}} />
              <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 26, color: INK}}>{f}</div>
            </div>
          ))}
        </div>
      </div>

      {frame >= aiF - 4 && (
        <div style={{position: 'absolute', top: 710, left: 60, right: 60, textAlign: 'center', opacity: aiPop}}>
          <div
            style={{
              fontFamily: 'Pop',
              fontWeight: 900,
              fontSize: 150,
              lineHeight: 1,
              color: ORANGE,
              transform: `scale(${(0.85 + 0.15 * aiPop) * aiDonePulse})`,
            }}
          >
            {aiPct}%
          </div>
          <div
            style={{
              fontFamily: 'Mono',
              fontWeight: 700,
              fontSize: 27,
              color: INK,
              marginTop: 14,
              opacity: lin(frame, aiF + 8, aiF + 24),
            }}
          >
            commit framework ditulis AI agent (Amp)
          </div>
        </div>
      )}

      {frame >= skillF - 2 && (
        <div style={{position: 'absolute', top: 978, left: 70, right: 70, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              background: INK,
              borderRadius: 999,
              padding: '20px 38px',
              textAlign: 'center',
              fontFamily: 'Mono',
              fontWeight: 700,
              fontSize: 26,
              lineHeight: 1.4,
              color: CREAM,
              boxShadow: '0 14px 32px rgba(22, 19, 14, 0.16)',
              transform: `scale(${0.6 + 0.4 * skillP})`,
              opacity: skillP,
            }}
          >
            <span style={{color: ORANGE}}>AI SKILLS INCLUDED</span> — tiap app baru dibekali skill AI agent
          </div>
        </div>
      )}
    </Cam>
  );
};

/* ---------------- SCENE 4 — RUST GAP ---------------- */
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const s4 = cues.bounds[2];
  const dur = fr(cues.bounds[3] - s4);
  const betaF = fr(cues.ev.beta_stamp - s4);
  const bladeF = fr(cues.ev.blade_x - s4);
  const rollbackF = fr(cues.ev.rollback_x - s4);

  const betaP = spr(frame, betaF, 8, 175);
  const scShake = shake(frame - betaF, 11) + shake(frame - bladeF, 6) + shake(frame - rollbackF, 6);

  const rows = [
    {label: 'Blade', tag: 'BELUM ADA', ok: false, strikeAt: bladeF},
    {label: 'migration — forward only', tag: 'BISA', ok: true, strikeAt: -1},
    {label: 'migration — rollback', tag: 'BELUM BISA', ok: false, strikeAt: rollbackF},
  ];

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill style={{transform: `translateX(${scShake}px)`}}>
        <div style={{position: 'absolute', top: 256, left: 60, right: 60}}>
          <KineticWords text="TAPI MASIH BETA" frame={frame} delay={2} size={56} color={ORANGE_D} />
        </div>

        <div
          style={{
            position: 'absolute',
            top: 452,
            left: 130,
            width: 820,
            display: 'flex',
            flexDirection: 'column',
            gap: 30,
          }}
        >
          {rows.map((r, i) => {
            const rp = spr(frame, 4 + i * 5, 11, 190);
            const strikeW =
              r.strikeAt >= 0 ? lin(frame, r.strikeAt, r.strikeAt + 14, 0, 100, Easing.out(Easing.cubic)) : 0;
            return (
              <div
                key={r.label}
                style={{
                  minHeight: 124,
                  boxSizing: 'border-box',
                  background: CARD,
                  border: `2px solid ${r.ok ? GREEN : strikeW > 5 ? RED : LINE}`,
                  borderRadius: 22,
                  padding: '28px 30px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  boxShadow: CARD_SHADOW,
                  transform: `translateX(${(1 - rp) * 60}px)`,
                  opacity: rp,
                }}
              >
                <div style={{position: 'relative', display: 'inline-block'}}>
                  <span style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 30, color: strikeW > 60 ? MUT : INK}}>
                    {r.label}
                  </span>
                  {r.strikeAt >= 0 && frame >= r.strikeAt && (
                    <div
                      style={{
                        position: 'absolute',
                        left: -6,
                        top: '52%',
                        height: 6,
                        width: `${strikeW * 1.05}%`,
                        background: RED,
                        borderRadius: 3,
                        transform: 'translateY(-50%)',
                      }}
                    />
                  )}
                </div>
                <div
                  style={{
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 24,
                    color: CREAM,
                    background: r.ok ? GREEN : RED,
                    borderRadius: 10,
                    padding: '10px 18px',
                    flexShrink: 0,
                  }}
                >
                  {r.tag}
                </div>
              </div>
            );
          })}
        </div>

        {frame >= betaF - 2 && (
          <div
            style={{
              position: 'absolute',
              right: 90,
              top: 960,
              border: `6px solid ${RED}`,
              borderRadius: 20,
              padding: '16px 32px',
              background: 'rgba(255, 253, 246, 0.94)',
              boxShadow: '0 14px 30px rgba(217, 43, 31, 0.16)',
              transform: `scale(${2.2 - 1.2 * betaP}) rotate(-10deg)`,
              opacity: Math.min(1, betaP * 2.4),
              zIndex: 4,
            }}
          >
            <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 46, color: RED, letterSpacing: 1}}>
              MASIH BETA
            </div>
          </div>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 5 — GO ---------------- */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const s5 = cues.bounds[3];
  const dur = fr(cues.bounds[4] - s5);
  const goF = fr(cues.ev.go_panel - s5);
  const zeroF = fr(cues.ev.zero_chip - s5);
  const vsF = fr(cues.ev.vs_in - s5);

  const headP = spr(frame, goF, 11, 180);
  const underlineW = lin(frame, goF + 6, goF + 24, 0, 100, Easing.out(Easing.cubic));
  const zeroP = spr(frame, zeroF, 8, 200);
  const zeroSq = frame >= zeroF ? squash(frame - zeroF) : {sx: 1, sy: 1};
  const vsP = spr(frame, vsF, 11, 165);
  const vsBadgeP = spr(frame, vsF + 6, 9, 200);
  const scShake = shake(frame - zeroF, 10);

  const goPills = ['stdlib net/http', 'goroutines'];
  const rustPros = ['kecepatan maksimal', 'rasa magical Laravel'];
  const goPros = ['hampir sama kencang', 'bahasa simpel', 'compile hitungan detik'];

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill style={{transform: `translateX(${scShake}px)`}}>
        <div
          style={{
            position: 'absolute',
            top: 235,
            left: 110,
            width: 860,
            textAlign: 'center',
            transform: `scale(${0.9 + 0.1 * headP})`,
            opacity: headP,
          }}
        >
          <div style={{display: 'inline-block'}}>
            <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 100, lineHeight: 1.02, color: INK}}>
              LARAVEL GO
            </div>
            <div
              style={{
                height: 10,
                width: `${underlineW}%`,
                background: ORANGE,
                borderRadius: 6,
                marginTop: 6,
              }}
            />
          </div>
          <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 26, color: MUT, marginTop: 14}}>
            beta · rilis 2 Desember
          </div>
        </div>

        <div style={{position: 'absolute', top: 432, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22}}>
          {goPills.map((pill, i) => {
            const pp = spr(frame, goF + 26 + i * 14, 9, 200);
            return (
              <div
                key={pill}
                style={{
                  fontFamily: 'Mono',
                  fontWeight: 700,
                  fontSize: 28,
                  color: INK,
                  background: CARD,
                  border: `2px solid ${ORANGE}`,
                  borderRadius: 999,
                  padding: '12px 28px',
                  boxShadow: CARD_SHADOW,
                  transform: `scale(${pp})`,
                  opacity: pp,
                }}
              >
                {pill}
              </div>
            );
          })}
        </div>

        {frame >= zeroF - 2 && (
          <div style={{position: 'absolute', top: 552, left: 70, right: 70, display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                background: ORANGE,
                color: CREAM,
                fontFamily: 'Pop',
                fontWeight: 900,
                fontSize: 50,
                lineHeight: 1.1,
                padding: '22px 40px',
                borderRadius: 22,
                textAlign: 'center',
                boxShadow: '0 14px 34px rgba(232, 93, 31, 0.25)',
                transform: `scale(${(1.8 - 0.8 * zeroP) * zeroSq.sx}, ${(1.8 - 0.8 * zeroP) * zeroSq.sy})`,
                opacity: Math.min(1, zeroP * 2.5),
              }}
            >
              0 FRAMEWORK PIHAK KETIGA
            </div>
          </div>
        )}

        {frame >= vsF - 4 && (
          <div
            style={{
              position: 'absolute',
              top: 745,
              left: 110,
              width: 860,
              background: CARD,
              border: `2px solid ${LINE}`,
              borderRadius: 26,
              padding: '34px 30px',
              boxSizing: 'border-box',
              boxShadow: CARD_SHADOW,
              display: 'flex',
              alignItems: 'stretch',
              gap: 18,
              overflow: 'hidden',
              opacity: lin(frame, vsF - 4, vsF + 6),
            }}
          >
            <div style={{flex: 1, transform: `translateX(${(1 - vsP) * -140}px)`, opacity: vsP}}>
              <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: ORANGE, marginBottom: 20}}>RUST</div>
              <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
                {rustPros.map((item) => (
                  <div key={item} style={{display: 'flex', alignItems: 'flex-start', gap: 12}}>
                    <div style={{width: 12, height: 12, borderRadius: 6, background: ORANGE, marginTop: 12, flexShrink: 0}} />
                    <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 28, lineHeight: 1.3, color: INK}}>
                      {item}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 76, flexShrink: 0}}>
              <div style={{width: 2, flex: 1, background: LINE}} />
              <div
                style={{
                  margin: '14px 0',
                  fontFamily: 'Pop',
                  fontWeight: 900,
                  fontSize: 32,
                  color: CREAM,
                  background: ORANGE,
                  borderRadius: 14,
                  padding: '10px 14px',
                  transform: `scale(${vsBadgeP})`,
                }}
              >
                VS
              </div>
              <div style={{width: 2, flex: 1, background: LINE}} />
            </div>

            <div style={{flex: 1, transform: `translateX(${(1 - vsP) * 140}px)`, opacity: vsP}}>
              <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: INK, marginBottom: 20}}>GO</div>
              <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
                {goPros.map((item) => (
                  <div key={item} style={{display: 'flex', alignItems: 'flex-start', gap: 12}}>
                    <div style={{width: 12, height: 12, borderRadius: 6, background: INK, marginTop: 12, flexShrink: 0}} />
                    <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 28, lineHeight: 1.3, color: INK}}>
                      {item}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 6 — BENCHMARK ---------------- */
const BENCH_ROWS = [
  {text: 'Laravel Rust — 1.774 req/s · median 65 ms · RAM 179 MB', color: ORANGE_D, bg: CARD2, bold: true},
  {text: 'Rocket — 1.623 req/s', color: INK, bg: CARD, bold: false},
  {text: 'Beego (Go) — 1.596 req/s', color: INK, bg: CARD, bold: false},
  {text: 'Rails — 253 req/s', color: MUT, bg: CARD, bold: false},
  {text: 'Django — 183 req/s', color: MUT, bg: CARD, bold: false},
  {text: 'Laravel PHP — 97 req/s · median 1.995 ms · RAM 481 MB', color: RED, bg: CARD, bold: true},
];

const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const s6 = cues.bounds[4];
  const dur = fr(cues.bounds[5] - s6);
  const countF = fr(cues.ev.count0 - s6);
  const rustSlamF = fr(cues.ev.rust_slam - s6);
  const phpF = fr(cues.ev.php_in - s6);
  const x18F = fr(cues.ev.bench_x18 - s6);

  const rustPct = lin(frame, countF, rustSlamF, 0, 100, Easing.out(Easing.cubic));
  const rustVal = Math.round(lin(frame, countF, rustSlamF, 0, 1774, Easing.out(Easing.cubic)));
  const rustSlamP = spr(frame, rustSlamF, 9, 200);
  const phpP = spr(frame, phpF, 10, 190);
  const phpVal = Math.round(lin(frame, phpF, phpF + 16, 0, 97, Easing.out(Easing.cubic)));
  const phpBarW = lin(frame, phpF, phpF + 16, 0, (97 / 1774) * 100, Easing.out(Easing.cubic));
  const x18P = spr(frame, x18F, 8, 175);

  const scShake = shake(frame - rustSlamF, 11) + shake(frame - phpF, 6) + shake(frame - x18F, 15);

  return (
    <Cam frame={frame} dur={dur}>
      <AbsoluteFill style={{transform: `translateX(${scShake}px)`}}>
        <div style={{position: 'absolute', top: 222, left: 60, right: 60, textAlign: 'center'}}>
          <KineticWords text="BENCHMARK RESMI LARAVEL" frame={frame} delay={4} size={52} color={INK} />
          <div style={{fontFamily: 'Mono', fontWeight: 400, fontSize: 25, color: MUT, marginTop: 12, opacity: lin(frame, 16, 32)}}>
            k6 · aplikasi sama · server 4 GB + MySQL
          </div>
        </div>

        {/* Bar 1: Laravel Rust */}
        <div style={{position: 'absolute', top: 382, left: 90, width: 900, opacity: lin(frame, countF - 14, countF)}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 30, color: ORANGE_D}}>LARAVEL RUST</div>
            <div style={{transform: `scale(${frame >= rustSlamF ? 0.92 + 0.08 * rustSlamP : 1})`}}>
              <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 84, lineHeight: 1, color: INK}}>
                {fmtID(rustVal)}
              </span>
              <span style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 38, color: MUT}}> req/s</span>
            </div>
          </div>
          <div
            style={{
              marginTop: 10,
              height: 32,
              borderRadius: 10,
              background: CARD2,
              border: `2px solid ${LINE}`,
              overflow: 'hidden',
            }}
          >
            <div style={{height: '100%', width: `${rustPct}%`, background: ORANGE, borderRadius: 8}} />
          </div>
        </div>

        {/* Bar 2: Laravel PHP */}
        {frame >= phpF - 4 && (
          <div style={{position: 'absolute', top: 556, left: 90, width: 900, opacity: phpP}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 30, color: INK}}>LARAVEL PHP</div>
              <div>
                <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 84, lineHeight: 1, color: INK}}>
                  {phpVal}
                </span>
                <span style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 38, color: MUT}}> req/s</span>
              </div>
            </div>
            <div
              style={{
                marginTop: 10,
                height: 32,
                borderRadius: 10,
                background: CARD2,
                border: `2px solid ${LINE}`,
                overflow: 'hidden',
              }}
            >
              <div style={{height: '100%', width: `${phpBarW}%`, background: INK, borderRadius: 8}} />
            </div>
          </div>
        )}

        {/* Table CARD */}
        <div
          style={{
            position: 'absolute',
            top: 730,
            left: 80,
            width: 920,
            boxSizing: 'border-box',
            background: CARD,
            border: `2px solid ${LINE}`,
            borderRadius: 22,
            padding: '16px 20px',
            boxShadow: CARD_SHADOW,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            opacity: lin(frame, rustSlamF + 4, rustSlamF + 14),
          }}
        >
          {BENCH_ROWS.map((row, i) => {
            const rp = spr(frame, rustSlamF + 10 + i * 10, 11, 185);
            return (
              <div
                key={row.text}
                style={{
                  height: 54,
                  boxSizing: 'border-box',
                  background: row.bg,
                  borderRadius: 12,
                  padding: '0 16px',
                  display: 'flex',
                  alignItems: 'center',
                  fontFamily: 'Mono',
                  fontWeight: row.bold ? 700 : 400,
                  fontSize: 25,
                  color: row.color,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  transform: `translateY(${(1 - rp) * 20}px)`,
                  opacity: rp,
                }}
              >
                {row.text}
              </div>
            );
          })}
        </div>

        {frame >= x18F - 2 && (
          <div
            style={{
              position: 'absolute',
              right: 70,
              top: 845,
              border: `6px solid ${RED}`,
              borderRadius: 20,
              padding: '14px 28px',
              background: 'rgba(255, 253, 246, 0.94)',
              boxShadow: '0 14px 30px rgba(217, 43, 31, 0.16)',
              transform: `scale(${2.2 - 1.2 * x18P}) rotate(-10deg)`,
              opacity: Math.min(1, x18P * 2.5),
              zIndex: 4,
            }}
          >
            <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 50, color: RED, letterSpacing: 1}}>
              18x LIPAT
            </div>
          </div>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- SCENE 7 — CAVEAT ---------------- */
const Scene7: React.FC = () => {
  const frame = useCurrentFrame();
  const s7 = cues.bounds[5];
  const dur = fr(cues.bounds[6] - s7);
  const latF = fr(cues.ev.lat_in - s7);
  const cpuF = fr(cues.ev.cpu_in - s7);
  const ramF = fr(cues.ev.ram_in - s7);
  const murahF = fr(cues.ev.murah_in - s7);

  const latP = spr(frame, latF, 10, 185);
  const cpuPanelP = spr(frame, cpuF - 6, 11, 180);
  const ramPanelP = spr(frame, ramF - 6, 11, 180);

  const cpuRustTenths = Math.round(lin(frame, cpuF, cpuF + 50, 0, 42, Easing.out(Easing.cubic)));
  const cpuPhpTenths = Math.round(lin(frame, cpuF, cpuF + 50, 0, 524, Easing.out(Easing.cubic)));
  const cpuRustBar = lin(frame, cpuF, cpuF + 50, 0, 8, Easing.out(Easing.cubic));
  const cpuPhpBar = lin(frame, cpuF, cpuF + 50, 0, 100, Easing.out(Easing.cubic));

  const ramRustMb = Math.round(lin(frame, ramF, ramF + 50, 0, 16, Easing.out(Easing.cubic)));
  const ramPhpMb = Math.round(lin(frame, ramF, ramF + 50, 0, 134, Easing.out(Easing.cubic)));
  const ramRustBar = lin(frame, ramF, ramF + 50, 0, 12, Easing.out(Easing.cubic));
  const ramPhpBar = lin(frame, ramF, ramF + 50, 0, 100, Easing.out(Easing.cubic));

  const fmtPct = (tenths: number) => `${(tenths / 10).toFixed(1).replace('.', ',')}%`;

  return (
    <Cam frame={frame} dur={dur}>
      <div
        style={{
          position: 'absolute',
          top: 236,
          left: 60,
          right: 60,
          textAlign: 'center',
          fontFamily: 'Mono',
          fontWeight: 700,
          fontSize: 28,
          color: MUT,
          opacity: lin(frame, 4, 20),
        }}
      >
        beban normal · 50 req/s
      </div>

      {frame >= latF - 2 && (
        <div style={{position: 'absolute', top: 300, left: 70, right: 70, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              background: CARD,
              border: `2px solid ${ORANGE}`,
              borderRadius: 999,
              padding: '18px 34px',
              textAlign: 'center',
              fontFamily: 'Mono',
              fontWeight: 400,
              fontSize: 29,
              lineHeight: 1.35,
              color: INK,
              boxShadow: CARD_SHADOW,
              transform: `scale(${0.8 + 0.2 * latP})`,
              opacity: latP,
            }}
          >
            latency semua framework: 58–78 ms —{' '}
            <span style={{color: ORANGE_D, fontWeight: 700}}>MIRIP-MIRIP AJA</span>
          </div>
        </div>
      )}

      {frame >= cpuF - 6 && (
        <div
          style={{
            position: 'absolute',
            top: 492,
            left: 110,
            width: 860,
            boxSizing: 'border-box',
            background: CARD,
            border: `2px solid ${LINE}`,
            borderRadius: 24,
            padding: '24px 32px',
            boxShadow: CARD_SHADOW,
            transform: `translateY(${(1 - cpuPanelP) * 30}px)`,
            opacity: cpuPanelP,
          }}
        >
          <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 26, color: MUT, marginBottom: 16}}>CPU</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 16}}>
            <div style={{width: 295, flexShrink: 0, whiteSpace: 'nowrap', fontFamily: 'Pop', fontWeight: 900, fontSize: 40}}>
              <span style={{color: ORANGE}}>RUST {fmtPct(cpuRustTenths)}</span>
            </div>
            <div
              style={{
                flex: 1,
                height: 30,
                borderRadius: 10,
                background: CARD2,
                border: `2px solid ${LINE}`,
                overflow: 'hidden',
              }}
            >
              <div style={{height: '100%', width: `${cpuRustBar}%`, background: ORANGE, borderRadius: 8}} />
            </div>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{width: 295, flexShrink: 0, whiteSpace: 'nowrap', fontFamily: 'Pop', fontWeight: 900, fontSize: 40}}>
              <span style={{color: INK}}>PHP {fmtPct(cpuPhpTenths)}</span>
            </div>
            <div
              style={{
                flex: 1,
                height: 30,
                borderRadius: 10,
                background: CARD2,
                border: `2px solid ${LINE}`,
                overflow: 'hidden',
              }}
            >
              <div style={{height: '100%', width: `${cpuPhpBar}%`, background: INK, borderRadius: 8}} />
            </div>
          </div>
        </div>
      )}

      {frame >= ramF - 6 && (
        <div
          style={{
            position: 'absolute',
            top: 780,
            left: 110,
            width: 860,
            boxSizing: 'border-box',
            background: CARD,
            border: `2px solid ${LINE}`,
            borderRadius: 24,
            padding: '24px 32px',
            boxShadow: CARD_SHADOW,
            transform: `translateY(${(1 - ramPanelP) * 30}px)`,
            opacity: ramPanelP,
          }}
        >
          <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 26, color: MUT, marginBottom: 16}}>RAM</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 16}}>
            <div style={{width: 295, flexShrink: 0, whiteSpace: 'nowrap', fontFamily: 'Pop', fontWeight: 900, fontSize: 40}}>
              <span style={{color: ORANGE}}>RUST {ramRustMb} MB</span>
            </div>
            <div
              style={{
                flex: 1,
                height: 30,
                borderRadius: 10,
                background: CARD2,
                border: `2px solid ${LINE}`,
                overflow: 'hidden',
              }}
            >
              <div style={{height: '100%', width: `${ramRustBar}%`, background: ORANGE, borderRadius: 8}} />
            </div>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{width: 295, flexShrink: 0, whiteSpace: 'nowrap', fontFamily: 'Pop', fontWeight: 900, fontSize: 40}}>
              <span style={{color: INK}}>PHP {ramPhpMb} MB</span>
            </div>
            <div
              style={{
                flex: 1,
                height: 30,
                borderRadius: 10,
                background: CARD2,
                border: `2px solid ${LINE}`,
                overflow: 'hidden',
              }}
            >
              <div style={{height: '100%', width: `${ramPhpBar}%`, background: INK, borderRadius: 8}} />
            </div>
          </div>
        </div>
      )}

      {frame >= murahF - 2 && (
        <div style={{position: 'absolute', top: 1076, left: 60, right: 60, textAlign: 'center'}}>
          <KineticWords text="BIAYA SERVER JAUH LEBIH MURAH" frame={frame} delay={murahF} size={52} color={ORANGE} />
          <div
            style={{
              fontFamily: 'Mono',
              fontWeight: 700,
              fontSize: 27,
              color: INK,
              marginTop: 14,
              opacity: lin(frame, murahF + 14, murahF + 28),
            }}
          >
            dan tahan lonjakan traffic
          </div>
        </div>
      )}
    </Cam>
  );
};

/* ---------------- SCENE 8 — VERDICT ---------------- */
const Scene8: React.FC = () => {
  const frame = useCurrentFrame();
  const s8 = cues.bounds[6];
  const dur = fr(cues.dur - s8);
  const verdictF = fr(cues.ev.verdict_in - s8);
  const nggakF = verdictF + fr(1.05);
  const fwF = fr(cues.ev.fw_chips - s8);
  const stableF = fr(cues.ev.stable_in - s8);
  const questionF = fr(cues.ev.question_in - s8);

  const partAOp = lin(frame, questionF - 12, questionF, 1, 0);
  const nggakP = spr(frame, nggakF, 8, 205);
  const stableP = spr(frame, stableF, 10, 185);
  const logoP = spr(frame, questionF, 10, 170);
  const bob = Math.sin(frame * 0.11) * 6;

  const scShake = frame < questionF ? shake(frame - nggakF, 15) : 0;

  const fwChips = [
    {label: 'LARAVEL PHP', c: INK},
    {label: 'LARAVEL RUST', c: ORANGE},
    {label: 'LARAVEL GO', c: INK},
  ];
  const pollBtns = [
    {label: 'TIM RUST', bg: ORANGE, fg: CREAM, border: ORANGE},
    {label: 'TIM GO', bg: INK, fg: CREAM, border: INK},
    {label: 'TETAP PHP', bg: CARD, fg: INK, border: ORANGE},
  ];

  return (
    <Cam frame={frame} dur={dur} depth={0.22}>
      <AbsoluteFill style={{transform: `translateX(${scShake}px)`}}>
        {/* PART A */}
        {partAOp > 0 && (
          <div style={{opacity: partAOp}}>
            <div style={{position: 'absolute', top: 256, left: 60, right: 60}}>
              <KineticWords text="LARAVEL PHP MATI?" frame={frame} delay={verdictF} size={70} color={INK} />
            </div>

            {frame >= nggakF - 2 && (
              <div
                style={{
                  position: 'absolute',
                  top: 446,
                  left: 40,
                  right: 40,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 20,
                }}
              >
                <div
                  style={{
                    fontFamily: 'Pop',
                    fontWeight: 900,
                    fontSize: 168,
                    lineHeight: 1,
                    color: ORANGE,
                    transform: `scale(${1.9 - 0.9 * nggakP})`,
                    opacity: Math.min(1, nggakP * 2.5),
                  }}
                >
                  NGGAK.
                </div>
                <div
                  style={{
                    transform: `scale(${nggakP}) translateY(${bob}px)`,
                    opacity: Math.min(1, nggakP * 2.5),
                  }}
                >
                  <ElephantIcon width={156} height={130} />
                </div>
              </div>
            )}

            {frame >= fwF - 4 && (
              <div style={{position: 'absolute', top: 734, left: 40, right: 40, textAlign: 'center'}}>
                <div style={{display: 'flex', justifyContent: 'center', gap: 18}}>
                  {fwChips.map((chip, i) => {
                    const cp = spr(frame, fwF + i * 9, 9, 200);
                    return (
                      <div
                        key={chip.label}
                        style={{
                          width: 280,
                          boxSizing: 'border-box',
                          fontFamily: 'Pop',
                          fontWeight: 900,
                          fontSize: 34,
                          color: CREAM,
                          background: chip.c,
                          borderRadius: 18,
                          padding: '18px 16px',
                          textAlign: 'center',
                          boxShadow: CARD_SHADOW,
                          transform: `scale(${cp})`,
                          opacity: cp,
                        }}
                      >
                        {chip.label}
                      </div>
                    );
                  })}
                </div>
                <div
                  style={{
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 26,
                    color: INK,
                    marginTop: 26,
                    opacity: lin(frame, fwF + 26, fwF + 44),
                  }}
                >
                  dikembangkan barengan · rilis mingguan PHP tetap jalan
                </div>
              </div>
            )}

            {frame >= stableF - 2 && (
              <div style={{position: 'absolute', top: 996, left: 60, right: 60, display: 'flex', justifyContent: 'center'}}>
                <div
                  style={{
                    background: CARD,
                    border: `3px solid ${AMBER}`,
                    borderRadius: 999,
                    padding: '18px 36px',
                    fontFamily: 'Mono',
                    fontWeight: 700,
                    fontSize: 27,
                    color: INK,
                    boxShadow: CARD_SHADOW,
                    transform: `scale(${0.7 + 0.3 * stableP})`,
                    opacity: stableP,
                  }}
                >
                  STABLE ±6–8 MINGGU LAGI · AWAL 2027
                </div>
              </div>
            )}
          </div>
        )}

        {/* PART B */}
        {frame >= questionF - 4 && (
          <div>
            <div
              style={{
                position: 'absolute',
                top: 416,
                left: 0,
                right: 0,
                textAlign: 'center',
                transform: `scale(${0.85 + 0.15 * logoP})`,
                opacity: logoP,
              }}
            >
              <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 110, color: INK}}>DIBEDAH</span>
              <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 110, color: ORANGE}}>_</span>
              <span
                style={{
                  fontFamily: 'Mono',
                  fontWeight: 700,
                  fontSize: 80,
                  color: ORANGE,
                  opacity: Math.floor(frame / 16) % 2 === 0 ? 1 : 0.15,
                }}
              >
                ▊
              </span>
            </div>

            <div
              style={{
                position: 'absolute',
                top: 634,
                left: 60,
                right: 60,
                textAlign: 'center',
                fontFamily: 'Mono',
                fontWeight: 700,
                fontSize: 34,
                color: INK,
                opacity: lin(frame, questionF, questionF + 12),
              }}
            >
              LO TIM MANA?
            </div>

            <div
              style={{
                position: 'absolute',
                top: 726,
                left: 40,
                right: 40,
                display: 'flex',
                justifyContent: 'center',
                gap: 20,
              }}
            >
              {pollBtns.map((btn, i) => {
                const bp = spr(frame, questionF + i * 8, 9, 200);
                return (
                  <div
                    key={btn.label}
                    style={{
                      background: btn.bg,
                      color: btn.fg,
                      border: `3px solid ${btn.border}`,
                      fontFamily: 'Pop',
                      fontWeight: 900,
                      fontSize: 40,
                      lineHeight: 1.1,
                      borderRadius: 999,
                      padding: '20px 30px',
                      boxShadow: CARD_SHADOW,
                      transform: `scale(${bp})`,
                      opacity: bp,
                    }}
                  >
                    {btn.label}
                  </div>
                );
              })}
            </div>

            {/* Mascots flanking below the buttons, gentle bobbing */}
            <div
              style={{
                position: 'absolute',
                top: 866,
                left: 140,
                right: 140,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                opacity: lin(frame, questionF + 8, questionF + 24),
              }}
            >
              <div style={{transform: `translateY(${bob}px)`}}>
                <ElephantIcon width={180} height={150} />
              </div>
              <div style={{transform: `translateY(${-bob}px)`}}>
                <CrabIcon width={180} height={150} />
              </div>
            </div>

            <div
              style={{
                position: 'absolute',
                top: 1060,
                left: 60,
                right: 60,
                textAlign: 'center',
                fontFamily: 'Mono',
                fontSize: 24,
                color: MUT,
                opacity: lin(frame, questionF + 26, questionF + 44),
              }}
            >
              follow seri DIBEDAH — episode berikutnya: brute force
            </div>
          </div>
        )}
      </AbsoluteFill>
    </Cam>
  );
};

/* ---------------- ROOT COMP ---------------- */
export const Wipes: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = [
    [ORANGE, CREAM],
    [INK, ORANGE],
    [CREAM, INK],
    [ORANGE_D, CREAM],
    [INK, CREAM],
    [ORANGE, INK],
    [CREAM, ORANGE],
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

export const Main: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const bs = cues.bounds.map(fr);
  const total = fr(cues.dur);
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8] as React.FC[];
  const starts = [0, ...bs];
  const ends = [...bs, total];

  return (
    <AbsoluteFill style={{background: CREAM}}>
      <Audio src={staticFile('mix.wav')} />
      <Bg frame={frame} />
      {scenes.map((S, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={ends[i] - starts[i]}>
          <S />
        </Sequence>
      ))}
      <Header frame={frame} />
      <Captions frame={frame} />
      <Wipes />
      <AbsoluteFill
        style={{
          background: CREAM,
          opacity: lin(frame, total - 14, total),
          zIndex: 20,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
