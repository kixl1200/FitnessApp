import React from 'react';
import { ChevronRight, Clock, Repeat } from 'lucide-react';
import { Exercise } from '../types/fitness';
import { BODY_PART_MAP } from '../data/bodyParts';
import { DIFFICULTY_LABELS } from '../data/exercises';
import { ExerciseIllustration } from './ExerciseIllustration';

interface ExerciseCardProps {
  exercise: Exercise;
  showBodyPartBadge?: boolean;
  onSelect: (exercise: Exercise) => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  showBodyPartBadge = false,
  onSelect,
}) => {
  const bodyPart = BODY_PART_MAP[exercise.bodyPartId];

  return (
    <button
      type="button"
      className="exercise-card"
      onClick={() => onSelect(exercise)}
    >
      <div className="exercise-card-thumb">
        <ExerciseIllustration
          pose={exercise.pose}
          accentColor={bodyPart.accentColor}
          size="sm"
        />
      </div>

      <div className="exercise-card-body">
        <div className="exercise-card-tags">
          {showBodyPartBadge && (
            <span
              className="tag-pill tag-part"
              style={{
                backgroundColor: bodyPart.softBg,
                color: bodyPart.accentColor,
              }}
            >
              {bodyPart.shortName}
            </span>
          )}
          <span className={`tag-pill tag-diff-${exercise.difficulty}`}>
            {DIFFICULTY_LABELS[exercise.difficulty]}
          </span>
          <span className="tag-pill tag-goal">{exercise.goal}</span>
        </div>

        <h3 className="exercise-card-title">{exercise.name}</h3>
        <p className="exercise-card-summary">{exercise.summary}</p>

        <div className="exercise-card-meta">
          <span className="meta-item">
            <Repeat size={13} />
            {exercise.reps}
          </span>
          <span className="meta-item">
            <Clock size={13} />
            約{exercise.estimatedMinutes}分
          </span>
        </div>
      </div>

      <div className="exercise-card-arrow" aria-hidden="true">
        <ChevronRight size={20} />
      </div>
    </button>
  );
};
