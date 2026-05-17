
import React from 'react';
import { INITIAL_TOPICS } from '../constants';
import { Card } from '../components/Card';
import { LearningTopic, Language } from '../types';
import { motion } from 'framer-motion';

/* Cast motion components to any to bypass strict environment type checks for library-specific props like 'initial' and 'animate' */
const MotionDiv = motion.div as any;

interface CategoryTopicsViewProps {
  category: string;
  language: Language;
  onSelectTopic: (topic: LearningTopic) => void;
  onBack: () => void;
}

const THEMES: Record<string, string> = {
  'Science & Space': 'bg-blue-600 text-white',
  'Life Skills': 'bg-emerald-500 text-white',
  'Future Tech': 'bg-indigo-600 text-white',
  'Creative Arts': 'bg-rose-500 text-white',
  'History & Culture': 'bg-amber-600 text-white',
  'Mind & Wellbeing': 'bg-purple-500 text-white',
  'Finance': 'bg-green-600 text-white',
  'Nature & Environment': 'bg-gradient-to-br from-teal-600 via-emerald-600 to-green-500 text-white',
  'Communication': 'bg-sky-500 text-white',
};

const CategoryTopicsView: React.FC<CategoryTopicsViewProps> = ({ category, language, onSelectTopic, onBack }) => {
  const filteredTopics = INITIAL_TOPICS.filter(t => t.category === category);
  const themeClass = THEMES[category] || 'bg-slate-600 text-white';

  return (
    <div className="space-y-10 pb-24">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-4 rounded-2xl bg-white/60 hover:bg-white border border-white shadow-sm text-slate-500 hover:text-emerald-600 font-black transition-all active:scale-95 flex items-center gap-2"
        >
          <span>←</span>
          <span>{language === Language.HINDI ? "वापस" : "All Worlds"}</span>
        </button>
      </div>

      <MotionDiv 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={`p-12 rounded-[3.5rem] ${themeClass} shadow-2xl relative overflow-hidden`}
      >
        <div className="absolute top-[-20%] right-[-10%] w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[10%] w-32 h-32 bg-black/5 rounded-full blur-2xl" />
        
        {category === 'Nature & Environment' && (
          <>
            <div className="absolute top-10 right-20 text-6xl opacity-20 animate-pulse">🌿</div>
            <div className="absolute bottom-10 left-40 text-4xl opacity-10 animate-bounce">🍃</div>
            <div className="absolute top-1/2 right-1/4 text-5xl opacity-15">🌱</div>
          </>
        )}
        
        <div className="relative z-10">
          <h2 className="text-6xl font-black outfit tracking-tighter mb-4">{category}</h2>
          <p className="text-white/80 font-bold text-2xl max-w-xl leading-relaxed">
            {language === Language.HINDI 
              ? `${category} के रहस्यों को उजागर करें और नई ऊंचाइयों को छुएं।` 
              : `Unlock the secrets of ${category} and reach new heights of understanding.`}
          </p>
        </div>
      </MotionDiv>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredTopics.map((topic, idx) => (
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={topic.id}
          >
            <Card 
              onClick={() => onSelectTopic(topic)}
              className="group flex flex-col h-full !p-8 rounded-[3rem] border-4 border-white shadow-xl hover:shadow-emerald-500/10 hover:border-emerald-50 transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-slate-50 rounded-full group-hover:scale-150 transition-transform duration-700 opacity-50" />
              
              {category === 'Nature & Environment' && (
                <div className="absolute top-4 right-4 text-xl opacity-10 group-hover:opacity-30 transition-opacity">🌿</div>
              )}
              
              <div className="relative z-10">
                <div className="text-6xl mb-6 group-hover:scale-125 transition-transform origin-left inline-block">
                  {topic.icon}
                </div>
                <h3 className="text-2xl font-black outfit text-slate-800 mb-3 group-hover:text-emerald-500 transition-colors">
                  {topic.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-slate-400 font-bold uppercase tracking-widest">
                  <span>{language === Language.HINDI ? "शुरू करें" : "Start Adventure"}</span>
                  <span className="group-hover:translate-x-2 transition-transform">→</span>
                </div>
              </div>
            </Card>
          </MotionDiv>
        ))}
      </div>

      {filteredTopics.length === 0 && (
        <div className="text-center py-20 bg-white/40 rounded-[3rem] border-4 border-dashed border-white">
          <span className="text-6xl block mb-4">🔍</span>
          <p className="text-slate-400 font-bold italic text-xl">
            {language === Language.HINDI 
              ? "इस श्रेणी में अभी कोई विषय नहीं हैं। जल्द ही आ रहे हैं!" 
              : "No topics in this world yet. More coming soon!"}
          </p>
        </div>
      )}
    </div>
  );
};

export default CategoryTopicsView;
