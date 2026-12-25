export type BodySide = 'front' | 'back';

export type BodyPartId =
  | 'neck-shoulder'
  | 'chest'
  | 'arms'
  | 'abs'
  | 'quads'
  | 'back'
  | 'glutes'
  | 'hamstrings-calves'
  | 'full-body';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type ExerciseGoal = '引き締め' | '筋力アップ' | '姿勢・ケア' | '脂肪燃焼';

export type PoseKind =
  | 'plank'
  | 'crunch'
  | 'leg-raise'
  | 'squat'
  | 'lunge'
  | 'pushup'
  | 'dips'
  | 'bridge'
  | 'superman'
  | 'calf-raise'
  | 'stretch'
  | 'cardio';

export interface BodyPart {
  id: BodyPartId;
  name: string;
  shortName: string;
  englishName: string;
  side: BodySide | 'both';
  tagline: string;
  description: string;
  accentColor: string;
  softBg: string;
}

export interface Exercise {
  id: string;
  name: string;
  englishName: string;
  bodyPartId: BodyPartId;
  secondaryBodyPartIds?: BodyPartId[];
  difficulty: Difficulty;
  goal: ExerciseGoal;
  reps: string;
  sets: string;
  estimatedMinutes: number;
  timerSeconds: number;
  equipment: string;
  summary: string;
  targetMuscles: string[];
  steps: string[];
  tips: string[];
  pose: PoseKind;
}
