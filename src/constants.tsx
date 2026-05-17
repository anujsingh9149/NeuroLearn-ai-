
import { AgeGroup, ContentModality, LearningTopic, UserProfile, UserRole, DifficultyLevel, Language, LearningPost, PostType, StudyMaterial } from './types';

export const INITIAL_TOPICS: LearningTopic[] = [
  // Science & Space
  { id: 't1', title: 'How Planes Fly', category: 'Science & Space', icon: '✈️' },
  { id: 't5', title: 'The Solar System', category: 'Science & Space', icon: '🪐' },
  { id: 't7', title: 'Black Holes', category: 'Science & Space', icon: '🕳️' },
  { id: 't8', title: 'Water Cycle', category: 'Science & Space', icon: '💧' },
  { id: 't23', title: 'Microscopic World', category: 'Science & Space', icon: '🔬' },
  
  // Life Skills
  { id: 't2', title: 'Making Friends', category: 'Life Skills', icon: '🤝' },
  { id: 't4', title: 'Cooking Basics', category: 'Life Skills', icon: '🍳' },
  { id: 't9', title: 'Reading Emotions', category: 'Life Skills', icon: '🎭' },
  { id: 't10', title: 'Time Management', category: 'Life Skills', icon: '⏰' },
  { id: 't24', title: 'Public Speaking', category: 'Life Skills', icon: '🗣️' },
  
  // Future Tech
  { id: 't3', title: 'Intro to Coding', category: 'Future Tech', icon: '💻' },
  { id: 't11', title: 'Artificial Intelligence', category: 'Future Tech', icon: '🤖' },
  { id: 't12', title: 'How the Internet Works', category: 'Future Tech', icon: '🌐' },
  { id: 't25', title: 'Virtual Reality', category: 'Future Tech', icon: '🥽' },
  
  // Creative Arts
  { id: 't13', title: 'Color Theory', category: 'Creative Arts', icon: '🎨' },
  { id: 't14', title: 'Making Music', category: 'Creative Arts', icon: '🎵' },
  { id: 't15', title: 'Digital Photography', category: 'Creative Arts', icon: '📸' },
  { id: 't26', title: 'Animation Basics', category: 'Creative Arts', icon: '🎞️' },
  
  // History & Culture
  { id: 't16', title: 'Ancient Egypt', category: 'History & Culture', icon: '🏺' },
  { id: 't17', title: 'The Dinosaurs', category: 'History & Culture', icon: '🦖' },
  { id: 't18', title: 'World Festivals', category: 'History & Culture', icon: '🏮' },
  { id: 't27', title: 'The Silk Road', category: 'History & Culture', icon: '🐪' },

  // Mind & Wellbeing
  { id: 't19', title: 'Deep Breathing', category: 'Mind & Wellbeing', icon: '🌬️' },
  { id: 't20', title: 'Growth Mindset', category: 'Mind & Wellbeing', icon: '🌱' },
  { id: 't21', title: 'Understanding Stress', category: 'Mind & Wellbeing', icon: '🧠' },
  { id: 't28', title: 'Sleep Hygiene', category: 'Mind & Wellbeing', icon: '💤' },
  
  // Finance
  { id: 't6', title: 'Budgeting 101', category: 'Finance', icon: '💰' },
  { id: 't22', title: 'Saving Money', category: 'Finance', icon: '🐷' },
  { id: 't29', title: 'Crypto for Beginners', category: 'Finance', icon: '🪙' },

  // Nature & Environment
  { id: 't30', title: 'Ocean Life', category: 'Nature & Environment', icon: '🐋' },
  { id: 't31', title: 'Rainforest Secrets', category: 'Nature & Environment', icon: '🌴' },
  { id: 't32', title: 'Recycling Power', category: 'Nature & Environment', icon: '♻️' },
  { id: 't33', title: 'Climate Change', category: 'Nature & Environment', icon: '🌍' },

  // Communication
  { id: 't34', title: 'Body Language', category: 'Communication', icon: '💁' },
  { id: 't35', title: 'Active Listening', category: 'Communication', icon: '👂' },
  { id: 't36', title: 'Writing Letters', category: 'Communication', icon: '✉️' },
  { id: 't37', title: 'Digital Etiquette', category: 'Communication', icon: '📱' },
];

export const DEFAULT_USER: UserProfile = {
  id: 'guest',
  name: 'Learner',
  email: '',
  points: 0,
  completedIds: [],
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Learner',
  streak: 0,
  role: UserRole.STUDENT,
  progress: {
    level: 1,
    points: 0,
    currentDifficulty: DifficultyLevel.BEGINNER,
    completedLessons: [],
    badges: []
  },
  preferences: {
    ageGroup: AgeGroup.CHILD,
    language: Language.ENGLISH,
    timerEnabled: false,
    dyslexiaFont: false,
    fontSize: 18,
    highContrast: false,
    activeModality: ContentModality.TEXT
  }
};

export const MOCK_USER: UserProfile = {
  ...DEFAULT_USER,
  id: 'mock-alex',
  name: 'Alex Rivera',
  email: 'alex@neurolearn.edu',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
  streak: 5,
  progress: {
    ...DEFAULT_USER.progress,
    level: 12,
    points: 1250,
    badges: [
      { id: 'b1', name: 'Early Bird', icon: '🌅' },
      { id: 'b2', name: 'Brainiac', icon: '🧠' }
    ]
  }
};

export const MOCK_POSTS: LearningPost[] = [
  {
    id: 'p1',
    topic: 'Photosynthesis',
    category: 'Science & Space',
    mediaUrl: 'https://images.unsplash.com/photo-1545239351-ef35f43d514b?auto=format&fit=crop&q=80&w=1000',
    type: PostType.IMAGE,
    likes: 1240,
    content: 'Plants use sunlight to make food! This process happens in the leaves where chlorophyll captures energy.',
    isLiked: false,
    isSaved: true
  }
];

export const MOCK_STUDY_MATERIALS: StudyMaterial[] = [
  {
    id: 'm1',
    title: 'Algebra Fundamentals',
    subject: 'Math',
    type: 'PDF',
    description: 'Basic introduction to variables and equations.'
  }
];
