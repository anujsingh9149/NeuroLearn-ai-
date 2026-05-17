
import React, { useState, useEffect } from 'react';
import { INITIAL_TOPICS } from '../constants';
import { Card } from '../components/Card';
import { AgeGroup, Language, LearningTopic } from '../types';
import { motion } from 'framer-motion';

/* Cast motion components to any to bypass strict environment type checks for library-specific props like 'initial' and 'animate' */
const MotionDiv = motion.div as any;
const MotionH2 = motion.h2 as any;

interface LearningHubViewProps {
  ageGroup: AgeGroup;
  language: Language;
  onSelectCategory: (category: string) => void;
}

const CATEGORY_METADATA: Record<string, { icon: string; color: string; desc: string; hindiDesc: string }> = {
  'Science & Space': { 
    icon: '🪐', 
    color: 'from-blue-600 to-indigo-500', 
    desc: 'Explore the stars, planets, and the wonders of physics.',
    hindiDesc: 'सितारों, ग्रहों और भौतिकी के चमत्कारों का अन्वेषण करें।'
  },
  'Life Skills': { 
    icon: '🤝', 
    color: 'from-emerald-500 to-teal-400', 
    desc: 'Learn everyday tasks, cooking, and social magic.',
    hindiDesc: 'रोजमर्रा के कार्यों, खाना पकाने और सामाजिक कौशल को सीखें।'
  },
  'Future Tech': { 
    icon: '💻', 
    color: 'from-indigo-600 to-cyan-500', 
    desc: 'Coding, AI, and how the digital world works.',
    hindiDesc: 'कोडिंग, एआई और डिजिटल दुनिया कैसे काम करती है।'
  },
  'Creative Arts': { 
    icon: '🎨', 
    color: 'from-rose-500 to-orange-400', 
    desc: 'Unleash your imagination through art and music.',
    hindiDesc: 'कला और संगीत के माध्यम से अपनी कल्पना को उजागर करें।'
  },
  'History & Culture': { 
    icon: '🏺', 
    color: 'from-amber-600 to-orange-500', 
    desc: 'Travel back in time to ancient civilizations and world cultures.',
    hindiDesc: 'प्राचीन सभ्यताओं और विश्व संस्कृतियों की यात्रा करें।'
  },
  'Mind & Wellbeing': { 
    icon: '🧘', 
    color: 'from-purple-500 to-fuchsia-400', 
    desc: 'Understand your brain, find your calm, and grow.',
    hindiDesc: 'अपने मस्तिष्क को समझें, शांति पाएं और आगे बढ़ें।'
  },
  'Finance': { 
    icon: '💰', 
    color: 'from-green-600 to-emerald-500', 
    desc: 'Master money, budgeting, and planning your future.',
    hindiDesc: 'पैसे, बजट और अपने भविष्य की योजना बनाने में महारत हासिल करें।'
  },
  'Nature & Environment': { 
    icon: '🌿', 
    color: 'from-teal-600 to-emerald-500', 
    desc: 'Discover our planet, ecosystems, and how to protect them.',
    hindiDesc: 'हमारे ग्रह, पारिस्थितिकी तंत्र और उनकी रक्षा कैसे करें, इसकी खोज करें।'
  },
  'Communication': { 
    icon: '💬', 
    color: 'from-sky-500 to-blue-400', 
    desc: 'Master the art of speaking, listening, and digital etiquette.',
    hindiDesc: 'बोलने, सुनने और डिजिटल शिष्टाचार की कला में महारत हासिल करें।'
  }
};

const LearningHubView: React.FC<LearningHubViewProps> = ({ ageGroup, language, onSelectCategory }) => {
  const [topics, setTopics] = useState<LearningTopic[]>(INITIAL_TOPICS);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) setRecentSearches(JSON.parse(saved));

    const fetchTopics = async () => {
      try {
        const res = await fetch('/api/topics');
        if (res.ok) {
          const data = await res.json();
          setTopics(data);
        }
      } catch (error) {
        console.error('Failed to fetch topics:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTopics();
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 2) {
      const updated = [query, ...recentSearches.filter(s => s !== query)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
    }
  };

  // Get unique categories present in topics
  const availableCategories: string[] = Array.from(new Set(topics.map(t => t.category)));
  
  const filteredCategories = availableCategories.filter(cat => 
    cat.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (CATEGORY_METADATA[cat]?.desc || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 font-bold">Loading Worlds...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-24">
      <div className="text-center max-w-2xl mx-auto space-y-6">
        <MotionH2 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-6xl font-black outfit text-slate-800 tracking-tighter"
        >
          {language === Language.HINDI ? "सीखने की दुनिया" : "Worlds of Learning"}
        </MotionH2>
        <p className="text-slate-500 font-bold text-xl leading-relaxed">
           {language === Language.HINDI 
             ? `नमस्ते! आज आप किस दुनिया की यात्रा करना चाहेंगे?` 
             : `Welcome back! Which world would you like to visit today?`}
        </p>

        {/* Real-time Search Bar */}
        <div className="relative max-w-md mx-auto group">
          <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-[2rem] blur opacity-20 group-focus-within:opacity-40 transition duration-500" />
          <div className="relative flex items-center bg-white border-2 border-slate-100 rounded-[2rem] px-6 py-4 shadow-xl">
            <span className="text-2xl mr-3">🔍</span>
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder={language === Language.HINDI ? "कुछ खोजें..." : "Search for magic..."}
              className="w-full bg-transparent border-none outline-none font-bold text-slate-700 placeholder:text-slate-300"
            />
          </div>
        </div>

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 self-center mr-2">
              {language === Language.HINDI ? "हाल की खोज:" : "Recent:"}
            </span>
            {recentSearches.map((s, i) => (
              <button 
                key={i}
                onClick={() => setSearchQuery(s)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-emerald-50 text-slate-500 hover:text-emerald-600 rounded-full text-xs font-bold transition-all border border-transparent hover:border-emerald-100"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCategories.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <span className="text-6xl mb-4 block">🏜️</span>
            <p className="text-slate-400 font-bold">No worlds found matching your search.</p>
          </div>
        ) : (
          filteredCategories.map((category, idx) => {
            const meta = CATEGORY_METADATA[category] || {
              icon: '🌟',
              color: 'from-slate-600 to-slate-500',
              desc: 'Discover new and exciting topics.',
              hindiDesc: 'नए और रोमांचक विषयों की खोज करें।'
            };
            
            return (
              <MotionDiv
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                key={category}
              >
                <Card 
                  onClick={() => onSelectCategory(category)}
                  className="group relative flex flex-col h-[320px] !p-0 rounded-[3rem] overflow-hidden border-4 border-white shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500"
                >
                  {/* Background Gradient Layer */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${meta.color} opacity-10 group-hover:opacity-20 transition-opacity`} />
                  
                  <div className="relative z-10 p-8 flex flex-col h-full">
                    <div className="text-7xl mb-6 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500">
                      {meta.icon}
                    </div>
                    
                    <h3 className="text-2xl font-black outfit text-slate-800 mb-2 leading-tight">
                      {category}
                    </h3>
                    
                    <p className="text-xs text-slate-500 font-bold leading-relaxed mb-6">
                      {language === Language.HINDI ? meta.hindiDesc : meta.desc}
                    </p>

                    <div className="mt-auto flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-emerald-500 transition-colors">
                        {language === Language.HINDI ? "खोलें →" : "Enter World →"}
                      </span>
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${meta.color} flex items-center justify-center text-white shadow-lg shadow-black/5 group-hover:scale-110 transition-transform`}>
                         <span className="text-xl font-black">→</span>
                      </div>
                    </div>
                  </div>
                </Card>
              </MotionDiv>
            );
          })
        )}
      </div>
    </div>
  );
};

export default LearningHubView;
