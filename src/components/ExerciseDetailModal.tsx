import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Dumbbell,
  Lightbulb,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react';
import { BodyPartId, Exercise } from '../types/fitness';
import { BODY_PART_MAP } from '../data/bodyParts';
import { DIFFICULTY_LABELS } from '../data/exercises';
import { ExerciseIllustration } from './ExerciseIllustration';

interface ExerciseDetailModalProps {
  exercise: Exercise | null;
  onClose: () => void;
  onJumpToBodyPart: (partId: BodyPartId) => void;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.001, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.38);
    });
  } catch {
    // Ignore audio errors if blocked
  }
}

export const ExerciseDetailModal: React.FC<ExerciseDetailModalProps> = ({
  exercise,
  onClose,
  onJumpToBodyPart,
}) => {
  const [duration, setDuration] = useState(30);
  const [remaining, setRemaining] = useState(30);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!exercise) return;
    setDuration(exercise.timerSeconds);
    setRemaining(exercise.timerSeconds);
    setRunning(false);
    setCompleted(false);
  }, [exercise]);

  useEffect(() => {
    if (!exercise) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [exercise, onClose]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setCompleted(true);
          playGentleChime();
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            navigator.vibrate([120, 80, 120]);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  if (!exercise) return null;

  const bodyPart = BODY_PART_MAP[exercise.bodyPartId];
  const progress = duration > 0 ? ((duration - remaining) / duration) * 100 : 0;

  const handleSelectDuration = (sec: number) => {
    setDuration(sec);
    setRemaining(sec);
    setRunning(false);
    setCompleted(false);
  };

  const handleToggleTimer = () => {
    if (remaining === 0) {
      setRemaining(duration);
      setCompleted(false);
      setRunning(true);
    } else {
      setRunning((prev) => !prev);
    }
  };

  const handleResetTimer = () => {
    setRunning(false);
    setCompleted(false);
    setRemaining(duration);
  };

  const formattedTime = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(
    remaining % 60
  ).padStart(2, '0')}`;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
      onClick={onClose}
    >
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-handle" aria-hidden="true" />

        <div className="modal-header">
          <div className="modal-header-tags">
            <span
              className="tag-pill tag-part"
              style={{
                backgroundColor: bodyPart.softBg,
                color: bodyPart.accentColor,
              }}
            >
              {bodyPart.name}
            </span>
            <span className={`tag-pill tag-diff-${exercise.difficulty}`}>
              {DIFFICULTY_LABELS[exercise.difficulty]}
            </span>
            <span className="tag-pill tag-goal">{exercise.goal}</span>
          </div>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="閉じる"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-content">
          <h2 id="exercise-modal-title" className="modal-title">
            {exercise.name}
          </h2>
          <p className="modal-english">{exercise.englishName}</p>
          <p className="modal-summary">{exercise.summary}</p>

          <div className="modal-illustration-wrap">
            <ExerciseIllustration
              pose={exercise.pose}
              accentColor={bodyPart.accentColor}
              size="lg"
            />
          </div>

          {/* Key metrics */}
          <div className="metrics-grid">
            <div className="metric-box">
              <div className="metric-label">
                <Repeat size={14} />
                <span>目安の回数・時間</span>
              </div>
              <div className="metric-value">{exercise.reps}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">
                <Clock size={14} />
                <span>セット数 / 所要目安</span>
              </div>
              <div className="metric-value">
                {exercise.sets}
                <span className="metric-sub"> / 約{exercise.estimatedMinutes}分</span>
              </div>
            </div>
            <div className="metric-box metric-box-wide">
              <div className="metric-label">
                <Dumbbell size={14} />
                <span>必要な道具</span>
              </div>
              <div className="metric-value">{exercise.equipment}</div>
            </div>
          </div>

          {/* Handy inline guide timer */}
          <section className="timer-card" aria-label="ガイドタイマー">
            <div className="timer-top">
              <div className="timer-title-wrap">
                <Timer size={18} />
                <span>ガイドタイマー</span>
              </div>
              <div className="timer-presets">
                {[30, 45, 60].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    className={`timer-preset-btn ${duration === sec ? 'is-active' : ''}`}
                    onClick={() => handleSelectDuration(sec)}
                  >
                    {sec}秒
                  </button>
                ))}
              </div>
            </div>

            <div className="timer-main">
              <div className={`timer-clock ${completed ? 'is-done' : ''}`}>
                {completed ? 'お疲れさま！' : formattedTime}
              </div>

              <div className="timer-actions">
                <button
                  type="button"
                  className={`timer-primary-btn ${running ? 'is-running' : ''}`}
                  onClick={handleToggleTimer}
                >
                  {running ? <Pause size={16} /> : <Play size={16} />}
                  <span>{running ? '一時停止' : remaining === 0 ? 'もう一度' : 'スタート'}</span>
                </button>
                <button
                  type="button"
                  className="timer-reset-btn"
                  onClick={handleResetTimer}
                  aria-label="タイマーをリセット"
                >
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>

            <div className="timer-progress-track">
              <div
                className="timer-progress-bar"
                style={{ width: `${progress}%` }}
              />
            </div>
          </section>

          {/* Target Muscles */}
          <section className="detail-section">
            <h3 className="detail-section-title">主に効く筋肉</h3>
            <div className="muscle-chips">
              {exercise.targetMuscles.map((muscle) => (
                <span key={muscle} className="muscle-chip">
                  {muscle}
                </span>
              ))}
            </div>
          </section>

          {/* Steps */}
          <section className="detail-section">
            <h3 className="detail-section-title">やり方（ステップ）</h3>
            <ol className="steps-list">
              {exercise.steps.map((step, index) => (
                <li key={index} className="step-item">
                  <span className="step-number">{index + 1}</span>
                  <p className="step-text">{step}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Tips */}
          <section className="tips-card">
            <div className="tips-header">
              <Lightbulb size={18} />
              <h3>効かせるコツ・注意点</h3>
            </div>
            <ul className="tips-list">
              {exercise.tips.map((tip, index) => (
                <li key={index} className="tip-item">
                  <CheckCircle2 size={16} className="tip-icon" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Related body parts */}
          {exercise.secondaryBodyPartIds && exercise.secondaryBodyPartIds.length > 0 && (
            <section className="detail-section">
              <h3 className="detail-section-title">あわせて鍛えられる部位</h3>
              <div className="related-parts">
                {exercise.secondaryBodyPartIds.map((partId) => {
                  const related = BODY_PART_MAP[partId];
                  return (
                    <button
                      key={partId}
                      type="button"
                      className="related-part-btn"
                      onClick={() => {
                        onClose();
                        onJumpToBodyPart(partId);
                      }}
                    >
                      {related.name}の運動を見る
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
