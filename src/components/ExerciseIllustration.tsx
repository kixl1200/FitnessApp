import React from 'react';
import { PoseKind } from '../types/fitness';

interface ExerciseIllustrationProps {
  pose: PoseKind;
  accentColor?: string;
  size?: 'sm' | 'lg';
}

export const ExerciseIllustration: React.FC<ExerciseIllustrationProps> = ({
  pose,
  accentColor = '#0EA5A4',
  size = 'lg',
}) => {
  const isSmall = size === 'sm';

  return (
    <svg
      viewBox="0 0 220 140"
      className={`pose-svg ${isSmall ? 'pose-svg-sm' : 'pose-svg-lg'}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`bg-${pose}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accentColor} stopOpacity="0.16" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.09" />
        </linearGradient>
      </defs>

      <rect x="8" y="8" width="204" height="124" rx="22" fill={`url(#bg-${pose})`} />
      <circle cx="176" cy="34" r="24" fill="#FFFFFF" opacity="0.55" />
      <line x1="28" y1="114" x2="192" y2="114" stroke="#B7DCD9" strokeWidth="3" strokeLinecap="round" />

      {pose === 'plank' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="166" cy="70" r="10" fill="#0F2937" />
          <line x1="154" y1="76" x2="72" y2="90" stroke={accentColor} strokeWidth="11" />
          <line x1="146" y1="79" x2="146" y2="108" stroke="#0F2937" strokeWidth="7" />
          <line x1="146" y1="108" x2="164" y2="108" stroke="#0F2937" strokeWidth="6" />
          <line x1="72" y1="90" x2="46" y2="109" stroke="#0F2937" strokeWidth="7" />
          <path d="M96 64 L132 58" stroke="#F97316" strokeWidth="3" strokeDasharray="5 4" />
        </g>
      )}

      {pose === 'crunch' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="72" cy="70" r="10" fill="#0F2937" />
          <path d="M78 82 Q96 105 118 106" fill="none" stroke={accentColor} strokeWidth="11" />
          <path d="M118 106 L144 74 L164 109" fill="none" stroke="#0F2937" strokeWidth="8" />
          <path d="M84 84 L96 72" fill="none" stroke="#0F2937" strokeWidth="6" />
          <path d="M62 52 Q72 40 86 48" fill="none" stroke="#F97316" strokeWidth="3" />
        </g>
      )}

      {pose === 'leg-raise' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="58" cy="100" r="9.5" fill="#0F2937" />
          <line x1="68" y1="104" x2="122" y2="104" stroke={accentColor} strokeWidth="11" />
          <line x1="122" y1="104" x2="148" y2="44" stroke="#0F2937" strokeWidth="8" />
          <path d="M158 58 Q168 78 158 96" fill="none" stroke="#F97316" strokeWidth="3" strokeDasharray="4 4" />
        </g>
      )}

      {pose === 'squat' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="114" cy="36" r="10" fill="#0F2937" />
          <line x1="112" y1="48" x2="96" y2="78" stroke={accentColor} strokeWidth="11" />
          <line x1="110" y1="54" x2="144" y2="56" stroke="#0F2937" strokeWidth="6.5" />
          <path d="M96 78 L128 80 L122 110" fill="none" stroke="#0F2937" strokeWidth="8" />
          <path d="M72 62 L72 86 M66 80 L72 86 L78 80" fill="none" stroke="#F97316" strokeWidth="3" />
        </g>
      )}

      {pose === 'lunge' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="110" cy="34" r="10" fill="#0F2937" />
          <line x1="110" y1="46" x2="110" y2="78" stroke={accentColor} strokeWidth="11" />
          <path d="M110 78 L146 80 L146 110" fill="none" stroke="#0F2937" strokeWidth="8" />
          <path d="M110 78 L84 96 L64 109" fill="none" stroke="#0F2937" strokeWidth="7.5" />
          <path d="M104 54 L94 70" fill="none" stroke="#0F2937" strokeWidth="6" />
          <path d="M134 50 L154 50" stroke="#F97316" strokeWidth="3" />
        </g>
      )}

      {pose === 'pushup' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="164" cy="54" r="10" fill="#0F2937" />
          <line x1="154" y1="62" x2="62" y2="104" stroke={accentColor} strokeWidth="11" />
          <path d="M144 68 L148 92 L152 110" fill="none" stroke="#0F2937" strokeWidth="7.5" />
          <path d="M174 74 L174 96 M168 90 L174 96 L180 90" fill="none" stroke="#F97316" strokeWidth="3" />
        </g>
      )}

      {pose === 'dips' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <rect x="44" y="76" width="44" height="36" rx="6" fill="#CBE7E4" stroke="#85C7C2" strokeWidth="2" />
          <circle cx="108" cy="48" r="9.5" fill="#0F2937" />
          <line x1="108" y1="60" x2="110" y2="88" stroke={accentColor} strokeWidth="11" />
          <path d="M106 64 L88 70 L82 78" fill="none" stroke="#0F2937" strokeWidth="7" />
          <path d="M110 88 L142 88 L158 110" fill="none" stroke="#0F2937" strokeWidth="8" />
          <path d="M126 52 L126 72" stroke="#F97316" strokeWidth="3" strokeDasharray="4 4" />
        </g>
      )}

      {pose === 'bridge' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="64" cy="100" r="9.5" fill="#0F2937" />
          <path d="M74 102 L126 72 L152 108" fill="none" stroke={accentColor} strokeWidth="11" />
          <line x1="126" y1="72" x2="152" y2="108" stroke="#0F2937" strokeWidth="8" />
          <path d="M118 52 L118 36 M112 42 L118 36 L124 42" fill="none" stroke="#F97316" strokeWidth="3" />
        </g>
      )}

      {pose === 'superman' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="152" cy="78" r="9.5" fill="#0F2937" />
          <path d="M54 88 Q106 112 146 88" fill="none" stroke={accentColor} strokeWidth="11" />
          <line x1="146" y1="88" x2="176" y2="72" stroke="#0F2937" strokeWidth="7" />
          <line x1="80" y1="98" x2="46" y2="82" stroke="#0F2937" strokeWidth="7" />
          <path d="M168 56 Q178 48 186 56" fill="none" stroke="#F97316" strokeWidth="3" />
        </g>
      )}

      {pose === 'calf-raise' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="110" cy="30" r="10" fill="#0F2937" />
          <line x1="110" y1="42" x2="110" y2="74" stroke={accentColor} strokeWidth="11" />
          <line x1="110" y1="74" x2="106" y2="104" stroke="#0F2937" strokeWidth="8" />
          <line x1="106" y1="104" x2="116" y2="110" stroke="#0F2937" strokeWidth="6" />
          <path d="M84 104 L84 82 M78 88 L84 82 L90 88" fill="none" stroke="#F97316" strokeWidth="3" />
        </g>
      )}

      {pose === 'stretch' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="110" cy="36" r="10" fill="#0F2937" />
          <line x1="110" y1="48" x2="110" y2="82" stroke={accentColor} strokeWidth="11" />
          <path d="M74 44 Q92 60 110 54 Q128 60 146 44" fill="none" stroke="#0F2937" strokeWidth="7" />
          <path d="M110 82 L98 110 M110 82 L122 110" fill="none" stroke="#0F2937" strokeWidth="7.5" />
          <circle cx="74" cy="40" r="4" fill="#F97316" />
          <circle cx="146" cy="40" r="4" fill="#F97316" />
        </g>
      )}

      {pose === 'cardio' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <circle cx="110" cy="34" r="10" fill="#0F2937" />
          <line x1="110" y1="46" x2="110" y2="78" stroke={accentColor} strokeWidth="11" />
          <path d="M76 30 L110 52 L144 30" fill="none" stroke="#0F2937" strokeWidth="7" />
          <path d="M84 108 L110 78 L136 108" fill="none" stroke="#0F2937" strokeWidth="8" />
          <path d="M62 44 Q56 54 62 64 M158 44 Q164 54 158 64" fill="none" stroke="#F97316" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
};
