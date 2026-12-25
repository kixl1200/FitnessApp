import React from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { BodyPartId, BodySide } from '../types/fitness';
import { BODY_PART_MAP } from '../data/bodyParts';

interface BodyMapProps {
  side: BodySide;
  onSideChange: (side: BodySide) => void;
  selectedPart: BodyPartId;
  onSelectPart: (partId: BodyPartId) => void;
  exerciseCounts: Record<BodyPartId, number>;
}

interface CalloutItem {
  id: BodyPartId;
  label: string;
  align: 'left' | 'right';
  topPercent: number;
}

const FRONT_CALLOUTS: CalloutItem[] = [
  { id: 'neck-shoulder', label: '首・肩', align: 'left', topPercent: 18 },
  { id: 'chest', label: '胸', align: 'right', topPercent: 25 },
  { id: 'arms', label: '腕・二の腕', align: 'left', topPercent: 36 },
  { id: 'abs', label: 'おなか', align: 'right', topPercent: 43 },
  { id: 'quads', label: '太もも前', align: 'left', topPercent: 64 },
];

const BACK_CALLOUTS: CalloutItem[] = [
  { id: 'neck-shoulder', label: '首・肩', align: 'left', topPercent: 18 },
  { id: 'back', label: '背中・腰', align: 'right', topPercent: 31 },
  { id: 'arms', label: '腕・二の腕', align: 'left', topPercent: 38 },
  { id: 'glutes', label: 'お尻', align: 'right', topPercent: 50 },
  { id: 'hamstrings-calves', label: 'もも裏・脚裏', align: 'left', topPercent: 70 },
];

export const BodyMap: React.FC<BodyMapProps> = ({
  side,
  onSideChange,
  selectedPart,
  onSelectPart,
  exerciseCounts,
}) => {
  const callouts = side === 'front' ? FRONT_CALLOUTS : BACK_CALLOUTS;

  const zoneProps = (partId: BodyPartId) => {
    const isActive = selectedPart === partId;
    return {
      role: 'button' as const,
      tabIndex: 0,
      'aria-label': `${BODY_PART_MAP[partId].name}を選択`,
      'aria-pressed': isActive,
      className: `body-zone ${isActive ? 'is-active' : ''}`,
      onClick: () => onSelectPart(partId),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectPart(partId);
        }
      },
    };
  };

  return (
    <div className="bodymap-card">
      <div className="bodymap-header">
        <div>
          <p className="bodymap-eyebrow">BODY MAP</p>
          <h2 className="bodymap-title">気になる部位をタップ</h2>
        </div>

        <div className="side-toggle" role="tablist" aria-label="体の向き切り替え">
          <button
            type="button"
            role="tab"
            aria-selected={side === 'front'}
            className={`side-toggle-btn ${side === 'front' ? 'is-active' : ''}`}
            onClick={() => onSideChange('front')}
          >
            前面
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={side === 'back'}
            className={`side-toggle-btn ${side === 'back' ? 'is-active' : ''}`}
            onClick={() => onSideChange('back')}
          >
            背面
          </button>
        </div>
      </div>

      <div className="bodymap-stage">
        <div className="bodymap-glow" aria-hidden="true" />

        {/* Interactive SVG silhouette */}
        <svg
          viewBox="0 0 260 440"
          className="bodymap-svg"
          role="img"
          aria-label={side === 'front' ? '人体マップ（前面）' : '人体マップ（背面）'}
        >
          <defs>
            <linearGradient id="bodyBase" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E6F4F3" />
              <stop offset="100%" stopColor="#D7ECEA" />
            </linearGradient>
            <linearGradient id="zoneActive" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF8A5B" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
            <linearGradient id="zoneIdle" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8FDCD6" />
              <stop offset="100%" stopColor="#63C7C1" />
            </linearGradient>
          </defs>

          {/* Soft floor shadow */}
          <ellipse cx="130" cy="422" rx="56" ry="8" fill="#CBE7E4" opacity="0.65" />

          {/* Base Human Silhouette */}
          <g fill="url(#bodyBase)" stroke="#9CCAC6" strokeWidth="2.2" strokeLinejoin="round">
            {/* Head */}
            <circle cx="130" cy="40" r="24" />
            {/* Neck */}
            <path d="M120 62 L140 62 L143 80 L117 80 Z" />
            {/* Torso + Shoulders */}
            <path d="M88 86 C98 76, 162 76, 172 86 L186 102 C188 112, 180 120, 172 126 L166 178 C165 196, 173 212, 173 228 L87 228 C87 212, 95 196, 94 178 L88 126 C80 120, 72 112, 74 102 Z" />
            {/* Left Arm */}
            <path d="M85 95 C72 104, 64 128, 56 164 L44 214 C41 224, 52 232, 60 223 L74 172 L86 128 Z" />
            {/* Right Arm */}
            <path d="M175 95 C188 104, 196 128, 204 164 L216 214 C219 224, 208 232, 200 223 L186 172 L174 128 Z" />
            {/* Left Leg */}
            <path d="M88 224 L126 224 L122 318 L115 404 C114 414, 95 416, 93 404 L88 318 C83 280, 84 248, 88 224 Z" />
            {/* Right Leg */}
            <path d="M134 224 L172 224 C176 248, 177 280, 172 318 L167 404 C165 416, 146 414, 145 404 L138 318 Z" />
          </g>

          {/* Subtle Face / Hair Indicator for Front vs Back clarity */}
          {side === 'front' ? (
            <g fill="none" stroke="#80B3AF" strokeWidth="2" strokeLinecap="round" opacity="0.6">
              <circle cx="122" cy="38" r="1.5" fill="#80B3AF" />
              <circle cx="138" cy="38" r="1.5" fill="#80B3AF" />
              <path d="M124 47 Q130 51 136 47" />
            </g>
          ) : (
            <path
              d="M112 30 C118 20, 142 20, 148 30 C152 40, 149 52, 142 56 L118 56 C111 52, 108 40, 112 30 Z"
              fill="#C3E2E0"
              opacity="0.7"
            />
          )}

          {side === 'front' ? (
            <>
              {/* Neck & Shoulders */}
              <g {...zoneProps('neck-shoulder')}>
                <path d="M117 66 Q130 72 143 66 L146 81 Q130 85 114 81 Z" />
                <ellipse cx="86" cy="100" rx="14" ry="15" transform="rotate(-16 86 100)" />
                <ellipse cx="174" cy="100" rx="14" ry="15" transform="rotate(16 174 100)" />
              </g>

              {/* Chest */}
              <g {...zoneProps('chest')}>
                <path d="M98 98 C108 92, 126 94, 128 106 L128 134 C118 138, 102 135, 96 124 Z" />
                <path d="M162 98 C152 92, 134 94, 132 106 L132 134 C142 138, 158 135, 164 124 Z" />
              </g>

              {/* Arms */}
              <g {...zoneProps('arms')}>
                <path d="M77 118 L66 164 L54 206 C52 212, 60 216, 64 209 L78 166 L87 124 Z" />
                <path d="M183 118 L194 164 L206 206 C208 212, 200 216, 196 209 L182 166 L173 124 Z" />
              </g>

              {/* Abs */}
              <g {...zoneProps('abs')}>
                <rect x="103" y="142" width="54" height="68" rx="18" />
                <line x1="130" y1="149" x2="130" y2="203" className="zone-detail-line" />
                <line x1="112" y1="166" x2="148" y2="166" className="zone-detail-line" />
                <line x1="114" y1="186" x2="146" y2="186" className="zone-detail-line" />
              </g>

              {/* Quads / Front Legs */}
              <g {...zoneProps('quads')}>
                <path d="M92 232 C104 226, 120 228, 123 242 L119 316 C113 324, 96 324, 92 314 C87 284, 88 254, 92 232 Z" />
                <path d="M168 232 C156 226, 140 228, 137 242 L141 316 C147 324, 164 324, 168 314 C173 284, 172 254, 168 232 Z" />
              </g>
            </>
          ) : (
            <>
              {/* Neck & Shoulders (Back) */}
              <g {...zoneProps('neck-shoulder')}>
                <path d="M116 66 Q130 72 144 66 L152 84 Q130 92 108 84 Z" />
                <ellipse cx="86" cy="100" rx="14" ry="15" transform="rotate(-16 86 100)" />
                <ellipse cx="174" cy="100" rx="14" ry="15" transform="rotate(16 174 100)" />
              </g>

              {/* Back & Lower Back */}
              <g {...zoneProps('back')}>
                <path d="M97 96 Q130 88 163 96 L157 188 Q130 198 103 188 Z" />
                <line x1="130" y1="100" x2="130" y2="184" className="zone-detail-line" />
              </g>

              {/* Arms (Back / Triceps) */}
              <g {...zoneProps('arms')}>
                <path d="M77 118 L66 164 L54 206 C52 212, 60 216, 64 209 L78 166 L87 124 Z" />
                <path d="M183 118 L194 164 L206 206 C208 212, 200 216, 196 209 L182 166 L173 124 Z" />
              </g>

              {/* Glutes */}
              <g {...zoneProps('glutes')}>
                <path d="M91 196 C104 190, 126 194, 128 210 L127 244 C112 252, 92 246, 89 226 Z" />
                <path d="M169 196 C156 190, 134 194, 132 210 L133 244 C148 252, 168 246, 171 226 Z" />
              </g>

              {/* Hamstrings & Calves */}
              <g {...zoneProps('hamstrings-calves')}>
                {/* Hamstrings */}
                <path d="M92 252 C104 256, 118 256, 123 252 L119 314 C112 320, 96 320, 92 312 Z" />
                <path d="M168 252 C156 256, 142 256, 137 252 L141 314 C148 320, 164 320, 168 312 Z" />
                {/* Calves */}
                <path d="M94 326 C104 322, 114 324, 118 332 L114 390 C108 396, 98 396, 95 388 Z" />
                <path d="M166 326 C156 322, 146 324, 142 332 L146 390 C152 396, 162 396, 165 388 Z" />
              </g>
            </>
          )}
        </svg>

        {/* Tappable floating labels around the silhouette */}
        <div className="bodymap-callouts" aria-label="部位ショートカット">
          {callouts.map((item) => {
            const isActive = selectedPart === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`callout-pill align-${item.align} ${isActive ? 'is-active' : ''}`}
                style={{ top: `${item.topPercent}%` }}
                onClick={() => onSelectPart(item.id)}
              >
                <span className="callout-dot" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer quick actions: Flip side & Full Body */}
      <div className="bodymap-footer">
        <button
          type="button"
          className={`fullbody-pill ${selectedPart === 'full-body' ? 'is-active' : ''}`}
          onClick={() => onSelectPart('full-body')}
        >
          <Sparkles size={16} />
          <span>全身ケア（{exerciseCounts['full-body']}種目）</span>
        </button>

        <button
          type="button"
          className="flip-icon-btn"
          onClick={() => onSideChange(side === 'front' ? 'back' : 'front')}
          aria-label="前面と背面を切り替え"
        >
          <RefreshCw size={15} />
          <span>{side === 'front' ? '背面を見る' : '前面を見る'}</span>
        </button>
      </div>
    </div>
  );
};
