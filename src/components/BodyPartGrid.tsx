import React from 'react';
import { ChevronRight } from 'lucide-react';
import { BODY_PARTS } from '../data/bodyParts';
import { BodyPartId } from '../types/fitness';

interface BodyPartGridProps {
  selectedPart: BodyPartId;
  exerciseCounts: Record<BodyPartId, number>;
  onSelectPart: (partId: BodyPartId) => void;
}

const SIDE_LABELS: Record<'front' | 'back' | 'both', string> = {
  front: '前面',
  back: '背面',
  both: '全身',
};

export const BodyPartGrid: React.FC<BodyPartGridProps> = ({
  selectedPart,
  exerciseCounts,
  onSelectPart,
}) => {
  return (
    <div className="part-grid">
      {BODY_PARTS.map((part) => {
        const isActive = selectedPart === part.id;
        return (
          <button
            key={part.id}
            type="button"
            className={`part-grid-card ${isActive ? 'is-active' : ''}`}
            onClick={() => onSelectPart(part.id)}
          >
            <div className="part-grid-top">
              <span
                className="part-dot"
                style={{ backgroundColor: part.accentColor }}
              />
              <span className="part-side-badge">{SIDE_LABELS[part.side]}</span>
            </div>

            <h3 className="part-grid-name">{part.name}</h3>
            <p className="part-grid-tagline">{part.tagline}</p>

            <div className="part-grid-footer">
              <span
                className="part-count-pill"
                style={{
                  backgroundColor: part.softBg,
                  color: part.accentColor,
                }}
              >
                {exerciseCounts[part.id]}種目
              </span>
              <ChevronRight size={16} className="part-grid-chevron" />
            </div>
          </button>
        );
      })}
    </div>
  );
};
