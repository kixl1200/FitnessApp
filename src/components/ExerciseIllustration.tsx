import React, { useEffect, useRef, useState } from 'react';
import { PoseKind } from '../types/fitness';

export interface PoseLeadConfig {
  cycleMs: number;
  isHold?: boolean;
  phaseLabels: [string, string];
  restLabel: string;
}

export const POSE_LEAD_CONFIG: Record<PoseKind, PoseLeadConfig> = {
  plank: {
    cycleMs: 4000,
    isHold: true,
    phaseLabels: ['吸って… 体幹をまっすぐ', '吐いて… お腹を引き締めてキープ'],
    restLabel: 'スタートで呼吸＆体幹リード開始',
  },
  crunch: {
    cycleMs: 3000,
    phaseLabels: ['息を吐いて上体を丸める', '息を吸ってゆっくり戻す'],
    restLabel: 'スタートで腹筋リズムをリード',
  },
  'leg-raise': {
    cycleMs: 3400,
    phaseLabels: ['両脚をまっすぐ持ち上げる', '床すれすれまでゆっくり下ろす'],
    restLabel: 'スタートで脚の上げ下げをリード',
  },
  squat: {
    cycleMs: 3200,
    phaseLabels: ['お尻を後ろへ・ゆっくり沈む', 'かかとで押して立ち上がる！'],
    restLabel: 'スタートでスクワットの動きをリード',
  },
  lunge: {
    cycleMs: 3200,
    phaseLabels: ['背筋を伸ばして真下に沈む', '前足で押して戻る！'],
    restLabel: 'スタートでランジの動きをリード',
  },
  pushup: {
    cycleMs: 3200,
    phaseLabels: ['肘を曲げてゆっくり下ろす', '床を力強く押し上げる！'],
    restLabel: 'スタートでプッシュアップをリード',
  },
  dips: {
    cycleMs: 3000,
    phaseLabels: ['肘を後ろへ曲げて下ろす', '二の腕で押し上げる！'],
    restLabel: 'スタートで二の腕の動きをリード',
  },
  bridge: {
    cycleMs: 3200,
    phaseLabels: ['お尻をキュッと持ち上げる', 'ゆっくり床すれすれまで下ろす'],
    restLabel: 'スタートでヒップリフトをリード',
  },
  superman: {
    cycleMs: 3400,
    phaseLabels: ['胸と脚をゆっくり浮かせる', '力を抜き切らずゆっくり戻す'],
    restLabel: 'スタートで背中の動きをリード',
  },
  'calf-raise': {
    cycleMs: 2400,
    phaseLabels: ['かかとを高く持ち上げる！', 'ゆっくり下ろす'],
    restLabel: 'スタートでかかとの上下をリード',
  },
  stretch: {
    cycleMs: 4200,
    phaseLabels: ['息を吸って大きく広げる', '息を吐いて心地よく戻す'],
    restLabel: 'スタートでストレッチの動きをリード',
  },
  cardio: {
    cycleMs: 1400,
    phaseLabels: ['手足を大きく開く！', 'リズミカルに閉じる！'],
    restLabel: 'スタートで全身リズムをリード',
  },
};

export interface LeadStatus {
  cue: string;
  phaseIndex: 0 | 1;
  cycleCount: number;
  progress: number; // 0..1 within current half-motion
}

interface ExerciseIllustrationProps {
  pose: PoseKind;
  accentColor?: string;
  size?: 'sm' | 'lg';
  isAnimating?: boolean;
  resetSignal?: number;
  paceMultiplier?: number; // 1 = normal, 0.75 = slow
  onLeadUpdate?: (status: LeadStatus) => void;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const STATIC_PHASE: Record<PoseKind, number> = {
  plank: 0.5,
  crunch: 0.82,
  'leg-raise': 0.85,
  squat: 0.88,
  lunge: 0.88,
  pushup: 0.35,
  dips: 0.35,
  bridge: 0.9,
  superman: 0.85,
  'calf-raise': 0.82,
  stretch: 0.5,
  cardio: 0.9,
};

export const ExerciseIllustration: React.FC<ExerciseIllustrationProps> = ({
  pose,
  accentColor = '#0EA5A4',
  size = 'lg',
  isAnimating = false,
  resetSignal = 0,
  paceMultiplier = 1,
  onLeadUpdate,
}) => {
  const isSmall = size === 'sm';
  const [phase, setPhase] = useState<number>(STATIC_PHASE[pose]);
  const [goingToPeak, setGoingToPeak] = useState<boolean>(true);

  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const lastCycleRef = useRef(0);
  const lastPhaseIndexRef = useRef<0 | 1>(0);
  const onLeadUpdateRef = useRef(onLeadUpdate);
  onLeadUpdateRef.current = onLeadUpdate;

  // Reset pose when exercise or resetSignal changes
  useEffect(() => {
    elapsedRef.current = 0;
    lastFrameRef.current = null;
    lastCycleRef.current = 0;
    lastPhaseIndexRef.current = 0;
    setPhase(STATIC_PHASE[pose]);
    setGoingToPeak(true);
    onLeadUpdateRef.current?.({
      cue: POSE_LEAD_CONFIG[pose].restLabel,
      phaseIndex: 0,
      cycleCount: 0,
      progress: 0,
    });
  }, [pose, resetSignal]);

  // 60fps kinematic animation loop while running
  useEffect(() => {
    if (!isAnimating) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const cycleMs = POSE_LEAD_CONFIG[pose].cycleMs / paceMultiplier;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(now - lastFrameRef.current, 100);
      lastFrameRef.current = now;
      elapsedRef.current += dt;

      const totalCycles = elapsedRef.current / cycleMs;
      const cyclePos = totalCycles % 1; // 0..1
      // Smooth cosine wave: 0 -> 1 -> 0
      const p = 0.5 - 0.5 * Math.cos(cyclePos * Math.PI * 2);
      const phaseIndex: 0 | 1 = cyclePos < 0.5 ? 0 : 1;
      const completedReps = Math.floor(totalCycles);

      setPhase(p);
      setGoingToPeak(phaseIndex === 0);

      if (
        completedReps !== lastCycleRef.current ||
        phaseIndex !== lastPhaseIndexRef.current ||
        elapsedRef.current < 120
      ) {
        lastCycleRef.current = completedReps;
        lastPhaseIndexRef.current = phaseIndex;
        onLeadUpdateRef.current?.({
          cue: POSE_LEAD_CONFIG[pose].phaseLabels[phaseIndex],
          phaseIndex,
          cycleCount: completedReps,
          progress: p,
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    // Emit initial active cue immediately on Start
    const initCyclePos = (elapsedRef.current / cycleMs) % 1;
    const initPhaseIndex: 0 | 1 = initCyclePos < 0.5 ? 0 : 1;
    onLeadUpdateRef.current?.({
      cue: POSE_LEAD_CONFIG[pose].phaseLabels[initPhaseIndex],
      phaseIndex: initPhaseIndex,
      cycleCount: Math.floor(elapsedRef.current / cycleMs),
      progress: 0.5 - 0.5 * Math.cos(initCyclePos * Math.PI * 2),
    });

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isAnimating, pose, paceMultiplier]);

  const p = phase;
  const gradientId = `bg-${pose}-${size}`;
  const arrowOpacity = isAnimating ? 0.95 : 0.72;

  return (
    <svg
      viewBox="0 0 220 140"
      className={`pose-svg ${isSmall ? 'pose-svg-sm' : 'pose-svg-lg'} ${
        isAnimating ? 'is-animating' : ''
      }`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accentColor} stopOpacity={isAnimating ? '0.22' : '0.16'} />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity={isAnimating ? '0.14' : '0.09'} />
        </linearGradient>
      </defs>

      <rect x="8" y="8" width="204" height="124" rx="22" fill={`url(#${gradientId})`} />
      <circle
        cx="176"
        cy="34"
        r={isAnimating ? lerp(22, 27, p) : 24}
        fill="#FFFFFF"
        opacity="0.55"
      />
      <line
        x1="28"
        y1="114"
        x2="192"
        y2="114"
        stroke="#B7DCD9"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* 1. PLANK: Stable body + gentle breathing & core activation wave */}
      {pose === 'plank' && (() => {
        const lift = isAnimating ? lerp(0, -2.5, p) : 0;
        const haloR = lerp(12, 22, p);
        const haloOp = isAnimating ? lerp(0.18, 0.42, p) : 0;
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            {isAnimating && (
              <circle cx="114" cy={84 + lift} r={haloR} fill={accentColor} opacity={haloOp} />
            )}
            <circle cx="166" cy={70 + lift} r="10" fill="#0F2937" />
            <line
              x1="154"
              y1={76 + lift}
              x2="72"
              y2={90 + lift * 0.6}
              stroke={accentColor}
              strokeWidth="11"
            />
            <line x1="146" y1={79 + lift} x2="146" y2="108" stroke="#0F2937" strokeWidth="7" />
            <line x1="146" y1="108" x2="164" y2="108" stroke="#0F2937" strokeWidth="6" />
            <line x1="72" y1={90 + lift * 0.6} x2="46" y2="109" stroke="#0F2937" strokeWidth="7" />
            <path
              d={`M96 ${64 + lift} L132 ${58 + lift}`}
              stroke="#F97316"
              strokeWidth="3"
              strokeDasharray="5 4"
              opacity={arrowOpacity}
            />
          </g>
        );
      })()}

      {/* 2. CRUNCH: Torso curls smoothly from lying flat to crunched up */}
      {pose === 'crunch' && (() => {
        const headX = lerp(58, 78, p);
        const headY = lerp(100, 64, p);
        const shoulderX = lerp(70, 84, p);
        const shoulderY = lerp(104, 78, p);
        const ctrlX = lerp(94, 96, p);
        const ctrlY = lerp(106, 106, p);
        const elbowX = lerp(76, 98, p);
        const elbowY = lerp(92, 68, p);
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx={headX} cy={headY} r="9.8" fill="#0F2937" />
            <path
              d={`M${shoulderX} ${shoulderY} Q${ctrlX} ${ctrlY} 118 106`}
              fill="none"
              stroke={accentColor}
              strokeWidth="11"
            />
            <path d="M118 106 L144 74 L164 109" fill="none" stroke="#0F2937" strokeWidth="8" />
            <path
              d={`M${shoulderX + 4} ${shoulderY + 2} L${elbowX} ${elbowY}`}
              fill="none"
              stroke="#0F2937"
              strokeWidth="6"
            />
            <path
              d="M62 54 Q76 42 90 50"
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              opacity={arrowOpacity}
            />
            {isAnimating && (
              <circle
                cx={goingToPeak ? 90 : 62}
                cy={goingToPeak ? 50 : 54}
                r="3.2"
                fill="#F97316"
              />
            )}
          </g>
        );
      })()}

      {/* 3. LEG RAISE: Straight legs pivot smoothly from floor to vertical */}
      {pose === 'leg-raise' && (() => {
        const deg = lerp(10, 82, p);
        const rad = (deg * Math.PI) / 180;
        const hipX = 118;
        const hipY = 104;
        const legLen = 64;
        const footX = hipX + Math.cos(rad) * legLen;
        const footY = hipY - Math.sin(rad) * legLen;
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="56" cy="100" r="9.5" fill="#0F2937" />
            <line x1="66" y1="104" x2={hipX} y2={hipY} stroke={accentColor} strokeWidth="11" />
            <line x1={hipX} y1={hipY} x2={footX} y2={footY} stroke="#0F2937" strokeWidth="8" />
            <path
              d="M164 52 Q178 74 170 96"
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              strokeDasharray="4 4"
              opacity={arrowOpacity}
            />
            {isAnimating && (
              <circle
                cx={goingToPeak ? 164 : 170}
                cy={goingToPeak ? 52 : 96}
                r="3.2"
                fill="#F97316"
              />
            )}
          </g>
        );
      })()}

      {/* 4. SQUAT: Upright standing <-> Deep balanced squat */}
      {pose === 'squat' && (() => {
        const headX = lerp(110, 118, p);
        const headY = lerp(24, 42, p);
        const shX = lerp(110, 114, p);
        const shY = lerp(36, 54, p);
        const hipX = lerp(110, 92, p);
        const hipY = lerp(70, 82, p);
        const kneeX = lerp(112, 130, p);
        const kneeY = lerp(90, 82, p);
        const handX = lerp(114, 148, p);
        const handY = lerp(64, 56, p);
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx={headX} cy={headY} r="9.8" fill="#0F2937" />
            <line x1={shX} y1={shY} x2={hipX} y2={hipY} stroke={accentColor} strokeWidth="11" />
            <line x1={shX} y1={shY + 4} x2={handX} y2={handY} stroke="#0F2937" strokeWidth="6.5" />
            <path
              d={`M${hipX} ${hipY} L${kneeX} ${kneeY} L118 110`}
              fill="none"
              stroke="#0F2937"
              strokeWidth="8"
            />
            <path
              d={
                goingToPeak
                  ? 'M68 54 L68 82 M62 76 L68 82 L74 76'
                  : 'M68 82 L68 54 M62 60 L68 54 L74 60'
              }
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              opacity={arrowOpacity}
            />
          </g>
        );
      })()}

      {/* 5. LUNGE: Split stance upright <-> Deep 90-degree lunge */}
      {pose === 'lunge' && (() => {
        const drop = lerp(0, 16, p);
        const headY = 24 + drop;
        const shY = 36 + drop;
        const hipY = 66 + drop;
        const frontKneeX = lerp(132, 146, p);
        const frontKneeY = lerp(88, 82, p);
        const backKneeX = lerp(92, 84, p);
        const backKneeY = lerp(92, 102, p);
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="110" cy={headY} r="9.8" fill="#0F2937" />
            <line x1="110" y1={shY} x2="110" y2={hipY} stroke={accentColor} strokeWidth="11" />
            <path
              d={`M110 ${hipY} L${frontKneeX} ${frontKneeY} L144 110`}
              fill="none"
              stroke="#0F2937"
              strokeWidth="8"
            />
            <path
              d={`M110 ${hipY} L${backKneeX} ${backKneeY} L66 109`}
              fill="none"
              stroke="#0F2937"
              strokeWidth="7.5"
            />
            <path
              d={`M105 ${shY + 8} L96 ${shY + 24}`}
              fill="none"
              stroke="#0F2937"
              strokeWidth="6"
            />
            <path
              d={
                goingToPeak
                  ? 'M166 44 L166 68 M160 62 L166 68 L172 62'
                  : 'M166 68 L166 44 M160 50 L166 44 L172 50'
              }
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              opacity={arrowOpacity}
            />
          </g>
        );
      })()}

      {/* 6. PUSHUP: Arms extended <-> Lowered toward mat */}
      {pose === 'pushup' && (() => {
        const headX = lerp(164, 166, p);
        const headY = lerp(48, 74, p);
        const shX = lerp(152, 154, p);
        const shY = lerp(57, 83, p);
        const elbowX = lerp(152, 138, p);
        const elbowY = lerp(84, 92, p);
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx={headX} cy={headY} r="9.8" fill="#0F2937" />
            <line x1={shX} y1={shY} x2="58" y2="106" stroke={accentColor} strokeWidth="11" />
            <path
              d={`M${shX - 6} ${shY + 3} L${elbowX} ${elbowY} L152 110`}
              fill="none"
              stroke="#0F2937"
              strokeWidth="7.5"
            />
            <path
              d={
                goingToPeak
                  ? 'M182 54 L182 82 M176 76 L182 82 L188 76'
                  : 'M182 82 L182 54 M176 60 L182 54 L188 60'
              }
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              opacity={arrowOpacity}
            />
          </g>
        );
      })()}

      {/* 7. DIPS: Arms straight on bench <-> Hips drop & elbows bend 90° */}
      {pose === 'dips' && (() => {
        const drop = lerp(0, 18, p);
        const headY = 40 + drop;
        const shY = 52 + drop;
        const hipY = 80 + drop;
        const elbowX = lerp(92, 82, p);
        const elbowY = lerp(64, 62 + drop * 0.5, p);
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="42"
              y="76"
              width="44"
              height="36"
              rx="6"
              fill="#CBE7E4"
              stroke="#85C7C2"
              strokeWidth="2"
            />
            <circle cx="110" cy={headY} r="9.5" fill="#0F2937" />
            <line x1="110" y1={shY} x2="112" y2={hipY} stroke={accentColor} strokeWidth="11" />
            <path
              d={`M107 ${shY + 4} L${elbowX} ${elbowY} L82 77`}
              fill="none"
              stroke="#0F2937"
              strokeWidth="7"
            />
            <path
              d={`M112 ${hipY} L144 ${lerp(82, 92, p)} L160 110`}
              fill="none"
              stroke="#0F2937"
              strokeWidth="8"
            />
            <path
              d={
                goingToPeak
                  ? 'M134 40 L134 66 M128 60 L134 66 L140 60'
                  : 'M134 66 L134 40 M128 46 L134 40 L140 46'
              }
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              opacity={arrowOpacity}
            />
          </g>
        );
      })()}

      {/* 8. BRIDGE (Glute Bridge): Hips on floor <-> Elevated straight bridge */}
      {pose === 'bridge' && (() => {
        const hipX = lerp(114, 118, p);
        const hipY = lerp(106, 76, p);
        const kneeX = lerp(136, 134, p);
        const kneeY = lerp(76, 68, p);
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="62" cy="100" r="9.5" fill="#0F2937" />
            <path
              d={`M74 104 L${hipX} ${hipY} L${kneeX} ${kneeY}`}
              fill="none"
              stroke={accentColor}
              strokeWidth="11"
            />
            <line x1={kneeX} y1={kneeY} x2="154" y2="109" stroke="#0F2937" strokeWidth="8" />
            <path
              d={
                goingToPeak
                  ? 'M112 62 L112 38 M106 44 L112 38 L118 44'
                  : 'M112 38 L112 62 M106 56 L112 62 L118 56'
              }
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              opacity={arrowOpacity}
            />
          </g>
        );
      })()}

      {/* 9. SUPERMAN: Flat prone <-> Lifted back arch */}
      {pose === 'superman' && (() => {
        const lift = lerp(0, 18, p);
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx={lerp(154, 152, p)} cy={100 - lift} r="9.5" fill="#0F2937" />
            <path
              d={`M56 ${106 - lift * 0.9} Q106 ${108 + lift * 0.2} 146 ${104 - lift * 0.85}`}
              fill="none"
              stroke={accentColor}
              strokeWidth="11"
            />
            <line
              x1="146"
              y1={104 - lift * 0.85}
              x2="178"
              y2={104 - lift * 1.6}
              stroke="#0F2937"
              strokeWidth="7"
            />
            <line
              x1="78"
              y1={106 - lift * 0.5}
              x2="44"
              y2={106 - lift * 1.4}
              stroke="#0F2937"
              strokeWidth="7"
            />
            <path
              d={
                goingToPeak
                  ? 'M184 82 L184 58 M178 64 L184 58 L190 64'
                  : 'M184 58 L184 82 M178 76 L184 82 L190 76'
              }
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              opacity={arrowOpacity}
            />
          </g>
        );
      })()}

      {/* 10. CALF RAISE: Flat feet <-> High tiptoe raise */}
      {pose === 'calf-raise' && (() => {
        const rise = lerp(0, 12, p);
        const heelY = 110 - rise;
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="110" cy={34 - rise} r="9.8" fill="#0F2937" />
            <line
              x1="110"
              y1={46 - rise}
              x2="110"
              y2={78 - rise}
              stroke={accentColor}
              strokeWidth="11"
            />
            <line
              x1="110"
              y1={78 - rise}
              x2="106"
              y2={heelY}
              stroke="#0F2937"
              strokeWidth="8"
            />
            <line x1="106" y1={heelY} x2="118" y2="110" stroke="#0F2937" strokeWidth="6" />
            <path
              d={
                goingToPeak
                  ? 'M82 104 L82 78 M76 84 L82 78 L88 84'
                  : 'M82 78 L82 104 M76 98 L82 104 L88 98'
              }
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              opacity={arrowOpacity}
            />
          </g>
        );
      })()}

      {/* 11. STRETCH: W-pose <-> Overhead Y reach with soft breathing circle */}
      {pose === 'stretch' && (() => {
        const handLeftX = lerp(74, 82, p);
        const handRightX = lerp(146, 138, p);
        const handY = lerp(56, 22, p);
        const elbowLeftX = lerp(84, 94, p);
        const elbowRightX = lerp(136, 126, p);
        const elbowY = lerp(64, 40, p);
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            {isAnimating && (
              <circle
                cx="110"
                cy="62"
                r={lerp(16, 30, p)}
                fill={accentColor}
                opacity={lerp(0.08, 0.2, p)}
              />
            )}
            <circle cx="110" cy="36" r="9.8" fill="#0F2937" />
            <line x1="110" y1="48" x2="110" y2="82" stroke={accentColor} strokeWidth="11" />
            <path
              d={`M${handLeftX} ${handY} L${elbowLeftX} ${elbowY} L110 54 L${elbowRightX} ${elbowY} L${handRightX} ${handY}`}
              fill="none"
              stroke="#0F2937"
              strokeWidth="7"
            />
            <path
              d="M110 82 L98 110 M110 82 L122 110"
              fill="none"
              stroke="#0F2937"
              strokeWidth="7.5"
            />
            <circle cx={handLeftX} cy={handY - 4} r="3.8" fill="#F97316" opacity={arrowOpacity} />
            <circle cx={handRightX} cy={handY - 4} r="3.8" fill="#F97316" opacity={arrowOpacity} />
          </g>
        );
      })()}

      {/* 12. CARDIO (Jumping Jacks): Closed stance <-> Star jump */}
      {pose === 'cardio' && (() => {
        const jump = lerp(0, 7, p);
        const handLeftX = lerp(92, 74, p);
        const handRightX = lerp(128, 146, p);
        const handY = lerp(74, 24, p) - jump;
        const footLeftX = lerp(103, 82, p);
        const footRightX = lerp(117, 138, p);
        const footY = 110 - jump;
        return (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle cx="110" cy={34 - jump} r="9.8" fill="#0F2937" />
            <line
              x1="110"
              y1={46 - jump}
              x2="110"
              y2={78 - jump}
              stroke={accentColor}
              strokeWidth="11"
            />
            <path
              d={`M${handLeftX} ${handY} L110 ${52 - jump} L${handRightX} ${handY}`}
              fill="none"
              stroke="#0F2937"
              strokeWidth="7"
            />
            <path
              d={`M${footLeftX} ${footY} L110 ${78 - jump} L${footRightX} ${footY}`}
              fill="none"
              stroke="#0F2937"
              strokeWidth="8"
            />
            <path
              d="M60 44 Q54 54 60 64 M160 44 Q166 54 160 64"
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              opacity={isAnimating ? lerp(0.2, 0.95, p) : 0.72}
            />
          </g>
        );
      })()}
    </svg>
  );
};
