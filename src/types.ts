
export enum AgeGroup {
  CHILD = 'CHILD',
  TEEN = 'TEEN',
  ADULT = 'ADULT'
}

export enum Language {
  ENGLISH = 'ENGLISH',
  HINDI = 'HINDI'
}

export enum ContentModality {
  TEXT = 'TEXT',
  STEPS = 'STEPS',
  AUDIO = 'AUDIO',
  EXAMPLES = 'EXAMPLES',
  VIDEO = 'VIDEO'
}

export enum DifficultyLevel {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED'
}

export enum UserRole {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  ADMIN = 'ADMIN'
}

// Added PostType enum for FeedPost component
export enum PostType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO'
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
}

export interface Progress {
  level: number;
  points: number;
  currentDifficulty: DifficultyLevel;
  completedLessons: string[];
  badges: Badge[];
}

export interface LearningTopic {
  id: string;
  title: string;
  category: string;
  icon: string;
}

// Added LearningPost interface for HomeFeedView and FeedPost
export interface LearningPost {
  id: string;
  topic: string;
  category: string;
  mediaUrl: string;
  type: PostType;
  likes: number;
  content: string;
  isLiked: boolean;
  isSaved: boolean;
}

// Added StudyMaterial interface for StudyMaterialView
export interface StudyMaterial {
  id: string;
  title: string;
  subject: string;
  type: 'PDF' | 'PPT' | 'DOC';
  description: string;
}

export interface UserPreferences {
  ageGroup: AgeGroup;
  language: Language;
  timerEnabled: boolean;
  dyslexiaFont: boolean;
  fontSize: number;
  highContrast: boolean;
  activeModality: ContentModality;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  preferences: UserPreferences;
  points: number;
  completedIds: string[];
  progress: Progress;
  avatar: string;
  streak: number;
  role: UserRole;
}

export interface Lesson {
  id: string;
  title: string;
  subject: string;
  summary: string;
  estimatedTime: number;
  baseDifficulty: DifficultyLevel;
}

export interface PerformanceMetric {
  score: number;
  attentionDrops: number;
  repeatedMistakes: number;
  timeSpent: number;
}

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}
