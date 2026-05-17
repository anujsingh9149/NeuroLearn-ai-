
import { UserProfile, PerformanceMetric, DifficultyLevel, ContentModality, Lesson } from './types';

/**
 * Adaptive Logic for NeuroLearn
 * This engine analyzes student behavior to adjust difficulty and modality.
 */
export const calculateNextState = (
  user: UserProfile, 
  lastPerformance: PerformanceMetric
): { nextDifficulty: DifficultyLevel; nextModality: ContentModality } => {
  
  let { currentDifficulty } = user.progress;
  let nextDifficulty = currentDifficulty;
  let nextModality = user.preferences.activeModality;

  // 1. Difficulty Logic
  // If score > 80% and low attention drops, increase difficulty
  if (lastPerformance.score >= 80 && lastPerformance.attentionDrops <= 1) {
    if (currentDifficulty === DifficultyLevel.BEGINNER) nextDifficulty = DifficultyLevel.INTERMEDIATE;
    else if (currentDifficulty === DifficultyLevel.INTERMEDIATE) nextDifficulty = DifficultyLevel.ADVANCED;
  } 
  // If score < 50% or many repeated mistakes, decrease difficulty
  else if (lastPerformance.score < 50 || lastPerformance.repeatedMistakes > 3) {
    if (currentDifficulty === DifficultyLevel.ADVANCED) nextDifficulty = DifficultyLevel.INTERMEDIATE;
    else if (currentDifficulty === DifficultyLevel.INTERMEDIATE) nextDifficulty = DifficultyLevel.BEGINNER;
  }

  // 2. Modality Logic (Attention-based adaptation)
  // If high attention drops in TEXT mode, suggest VIDEO or VISUAL
  if (lastPerformance.attentionDrops > 3 && nextModality === ContentModality.TEXT) {
    nextModality = ContentModality.VIDEO;
  }
  // If time spent is very high for TEXT, maybe switch to AUDIO narration
  if (lastPerformance.timeSpent > 600 && nextModality === ContentModality.TEXT) {
    nextModality = ContentModality.AUDIO;
  }

  return { nextDifficulty, nextModality };
};

/* Updated to use typed Lesson array */
export const getRecommendedLessons = (user: UserProfile, allLessons: Lesson[]) => {
  return allLessons.filter(l => 
    !user.progress.completedLessons.includes(l.id) && 
    l.baseDifficulty === user.progress.currentDifficulty
  );
};
