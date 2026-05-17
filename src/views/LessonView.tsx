
import React, { useState, useEffect, useRef } from 'react';
import { LearningTopic, AgeGroup, ContentModality, UserPreferences, Language } from '../types';
import { generateAdaptiveContent, generateAdaptiveQuiz, generateAudioContent, generateImageContent, generateVideoContent } from '../geminiService';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { motion, AnimatePresence } from 'framer-motion';

/* Cast motion components to any to bypass strict environment type checks for library-specific props like 'initial' and 'animate' */
const MotionDiv = motion.div as any;
const MotionButton = motion.button as any;

interface LessonViewProps {
  topic: LearningTopic;
  prefs: UserPreferences;
  onUpdatePrefs: (p: UserPreferences) => void;
  onBack: () => void;
  onLogout: () => void;
}

const LessonView: React.FC<LessonViewProps> = ({ topic, prefs, onUpdatePrefs, onBack, onLogout }) => {
  const [content, setContent] = useState<string>('');
  const [modality, setModality] = useState<ContentModality>(ContentModality.TEXT);
  const [isLoading, setIsLoading] = useState(true);
  const [quiz, setQuiz] = useState<any[]>([]);
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [timerExpired, setTimerExpired] = useState(false);
  const [audioData, setAudioData] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isMediaLoading, setIsMediaLoading] = useState(false);
  const [apiKeyError, setApiKeyError] = useState(false);
  const timerRef = useRef<any>(null);
  const totalTime = 30;

  useEffect(() => {
    const fetchContent = async () => {
      setIsLoading(true);
      setAudioData(null);
      setImageData(null);
      setVideoUrl(null);
      setIsMediaLoading(false);

      const res = await generateAdaptiveContent(topic.title, prefs.ageGroup, modality, prefs.language);
      setContent(res || '');
      setIsLoading(false);

      // Fetch media based on modality
      try {
        if (modality === ContentModality.AUDIO && res) {
          setIsMediaLoading(true);
          const audio = await generateAudioContent(res, prefs.language);
          setAudioData(audio);
          setIsMediaLoading(false);
        } else if (modality === ContentModality.EXAMPLES) {
          setIsMediaLoading(true);
          const video = await generateVideoContent(topic.title);
          if (video) {
            setVideoUrl(video);
          } else {
            const image = await generateImageContent(topic.title);
            setImageData(image);
          }
          setIsMediaLoading(false);
        } else if (modality === ContentModality.STEPS) {
          setIsMediaLoading(true);
          const image = await generateImageContent(topic.title);
          setImageData(image);
          setIsMediaLoading(false);
        }
      } catch (err: any) {
        console.error("Media fetch error:", err);
        if (err.message === "API_KEY_ERROR") {
          setApiKeyError(true);
        }
        setIsMediaLoading(false);
      }
    };
    fetchContent();
  }, [topic, prefs.ageGroup, modality, prefs.language]);

  useEffect(() => {
    return () => {
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  useEffect(() => {
    if (showQuiz && prefs.timerEnabled && !quizFinished && !timerExpired) {
      setTimeLeft(totalTime);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setTimerExpired(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [showQuiz, currentQuizIndex, prefs.timerEnabled, quizFinished, timerExpired]);

  const startQuiz = async () => {
    setIsLoading(true);
    const questions = await generateAdaptiveQuiz(topic.title, prefs.ageGroup, prefs.language);
    setQuiz(questions);
    setShowQuiz(true);
    setIsLoading(false);
  };

  const handleQuizAnswer = (idx: number) => {
    if (idx === quiz[currentQuizIndex].correctAnswerIndex) {
      clearInterval(timerRef.current);
      setTimerExpired(false);
      if (currentQuizIndex < quiz.length - 1) {
        setCurrentQuizIndex(currentQuizIndex + 1);
      } else {
        setQuizFinished(true);
      }
    } else {
      const msg = prefs.language === Language.HINDI 
        ? "लगभग! फिर से प्रयास करें - आप कर सकते हैं! 🌟" 
        : "Almost! Try again - you can do it! 🌟";
      alert(msg);
    }
  };

  const resetTimer = () => {
    setTimerExpired(false);
    setTimeLeft(totalTime);
  };

  const modalities = [
    { id: ContentModality.TEXT, label: prefs.language === Language.HINDI ? 'पढ़ें' : 'Read It', icon: '📖', color: 'bg-emerald-400' },
    { id: ContentModality.STEPS, label: prefs.language === Language.HINDI ? 'चरण' : 'Steps', icon: '🔢', color: 'bg-blue-400' },
    { id: ContentModality.AUDIO, label: prefs.language === Language.HINDI ? 'सुनें' : 'Listen', icon: '🔊', color: 'bg-indigo-400' },
    { id: ContentModality.EXAMPLES, label: prefs.language === Language.HINDI ? 'उदाहरण' : 'Real Life', icon: '🌍', color: 'bg-orange-400' },
  ];

  const playAudio = (base64Data: string) => {
    try {
      const binaryString = window.atob(base64Data);
      const len = binaryString.length;
      const bytes = new Int16Array(len / 2);
      for (let i = 0; i < len; i += 2) {
        bytes[i / 2] = (binaryString.charCodeAt(i + 1) << 8) | binaryString.charCodeAt(i);
      }
      
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const audioBuffer = audioCtx.createBuffer(1, bytes.length, 24000);
      const channelData = audioBuffer.getChannelData(0);
      
      for (let i = 0; i < bytes.length; i++) {
        channelData[i] = bytes[i] / 32768;
      }
      
      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtx.destination);
      source.start();
    } catch (error) {
      console.error("Error playing audio:", error);
    }
  };

  const renderModalityMedia = () => {
    if (apiKeyError) {
      return (
        <div className="mt-8 flex flex-col items-center justify-center p-12 bg-rose-50 rounded-[3rem] border-2 border-rose-200 text-center space-y-4">
          <div className="text-4xl">🔑</div>
          <h4 className="text-xl font-black text-rose-600">API Key Permission Error</h4>
          <p className="text-rose-500 font-bold text-sm max-w-xs">
            The current API key doesn't have permission for video generation (Veo model). 
            Please ensure you've selected a key from a <strong>paid Google Cloud project</strong> with billing enabled.
          </p>
          <Button 
            onClick={async () => {
              if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
                await window.aistudio.openSelectKey();
                setApiKeyError(false);
                // Trigger re-fetch by toggling modality or similar, but for now just reset error
                setModality(modality); 
              }
            }}
            variant="primary" 
            className="bg-rose-500 hover:bg-rose-600 text-white border-none"
          >
            Update API Key 🔄
          </Button>
        </div>
      );
    }

    if (isMediaLoading) {
      return (
        <div className="mt-8 flex flex-col items-center justify-center p-12 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">Generating Media...</p>
        </div>
      );
    }

    switch (modality) {
      case ContentModality.STEPS:
        const steps = content.split('\n').filter(line => /^\d+\./.test(line.trim()));
        const displaySteps = steps.length > 0 ? steps : [
          "1. First, we start with the basics.",
          "2. Then, we move to the next part.",
          "3. Finally, we complete the lesson!"
        ];

        return (
          <div className="mt-8 space-y-4">
             {displaySteps.map((stepText, i) => (
               <MotionDiv 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.2 }}
                key={i} 
                className="step-card group flex items-start gap-6 bg-white/50 backdrop-blur-md p-6 rounded-[2rem] border-2 border-white shadow-xl shadow-blue-500/5"
               >
                 <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-blue-200 shrink-0">
                   {i + 1}
                 </div>
                 <div className="flex-1">
                   <div className="w-full h-32 bg-slate-100 rounded-2xl mb-3 overflow-hidden relative border-2 border-blue-50">
                     {imageData ? (
                       <img src={imageData} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                     ) : (
                       <div className="absolute inset-0 flex items-center justify-center text-blue-300">
                          <span className="text-4xl">📸</span>
                       </div>
                     )}
                   </div>
                   <p className="text-slate-600 font-bold">{stepText.replace(/^\d+\.\s*/, '')}</p>
                 </div>
               </MotionDiv>
             ))}
          </div>
        );
      case ContentModality.AUDIO:
        return (
          <div className="mt-8 p-10 bg-indigo-600 rounded-[3rem] shadow-2xl shadow-indigo-300 relative overflow-hidden group">
            <div className="absolute top-[-20%] right-[-10%] w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000" />
            <div className="relative z-10 flex flex-col items-center gap-8">
              {audioData ? (
                <button 
                  onClick={() => playAudio(audioData)}
                  className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-4xl shadow-inner border border-white/30 backdrop-blur-md hover:scale-110 transition-transform active:scale-95"
                >
                  ▶️
                </button>
              ) : (
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-4xl shadow-inner border border-white/30 backdrop-blur-md cursor-not-allowed opacity-50">
                  🔇
                </div>
              )}
              <div className="flex items-center gap-2 h-20 w-full justify-center">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className={`waveform-bar ${audioData ? 'animate-pulse' : ''}`} style={{ animationDelay: `${i * 0.05}s`, background: '#fff' }} />
                ))}
              </div>
              <p className="text-white font-black text-sm tracking-widest uppercase opacity-80">
                {audioData ? 'Listen to the Narrative' : 'Audio Not Available'}
              </p>
            </div>
          </div>
        );
      case ContentModality.EXAMPLES:
        return (
          <div className="mt-8 relative group">
            <div className="absolute -inset-2 bg-gradient-to-r from-orange-400 via-pink-500 to-amber-400 rounded-[2.5rem] blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
            <div className="relative aspect-video bg-slate-900 rounded-[2.5rem] overflow-hidden border-4 border-white shadow-2xl">
              <div className="absolute top-4 left-4 bg-orange-500 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full shadow-lg z-10">Live Example</div>
              
              {videoUrl ? (
                <video 
                  controls 
                  src={videoUrl} 
                  className="w-full h-full object-cover"
                />
              ) : imageData ? (
                <img src={imageData} className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-all cursor-pointer">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center pl-1 shadow-2xl">
                     <div className="w-0 h-0 border-t-[12px] border-t-transparent border-l-[20px] border-l-orange-500 border-b-[12px] border-b-transparent" />
                  </div>
                </div>
              )}
            </div>
            <p className="mt-4 text-center text-slate-400 font-bold italic">Watch how this works in the real world 🎬</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-24">
      <div className="flex justify-between items-center mb-8">
        <MotionButton 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={onBack} 
          className="p-3 px-6 rounded-2xl bg-white/60 hover:bg-white border border-white shadow-sm text-slate-500 hover:text-emerald-600 font-black flex items-center gap-2 transition-all active:scale-95"
        >
          ← {prefs.language === Language.HINDI ? "लाइब्रेरी" : "Library"}
        </MotionButton>

        <MotionButton
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={onLogout} 
          className="p-3 px-6 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-100 shadow-sm text-rose-500 font-black flex items-center gap-2 transition-all active:scale-95"
        >
          <span>Logout</span>
          <span className="text-lg">🚪</span>
        </MotionButton>
      </div>

      {!showQuiz ? (
        <div className="space-y-8">
          <MotionDiv 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          >
            <div className="space-y-1">
              <div className="text-6xl mb-4 drop-shadow-lg">{topic.icon}</div>
              <h2 className="text-5xl font-black outfit text-slate-800 tracking-tighter leading-tight">{topic.title}</h2>
            </div>
            
            <div className="flex p-2 bg-white/60 backdrop-blur-xl border border-white rounded-[2rem] shadow-xl shadow-slate-200/50 overflow-x-auto no-scrollbar gap-1">
              {modalities.map(m => (
                <button
                  key={m.id}
                  onClick={() => setModality(m.id)}
                  className={`px-5 py-3 rounded-2xl text-xs font-black transition-all whitespace-nowrap flex items-center gap-2 ${
                    modality === m.id 
                      ? `${m.color} text-white shadow-lg shadow-${m.color.split('-')[1]}-200 scale-105` 
                      : 'text-slate-400 hover:bg-white/50'
                  }`}
                >
                  <span className="text-lg">{m.icon}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </MotionDiv>

          <Card className={`!p-10 min-h-[400px] leading-relaxed relative rounded-[3rem] border-4 border-white shadow-2xl shadow-slate-400/10 ${
            prefs.highContrast ? 'bg-black text-white border-slate-800' : 'bg-white/70 backdrop-blur-2xl'
          }`} style={{ fontSize: `${prefs.fontSize}px` }}>
            <AnimatePresence mode="wait">
              {isLoading ? (
                <MotionDiv 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-6"
                >
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-emerald-100 rounded-full" />
                    <div className="absolute inset-0 w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                  <p className="text-slate-400 font-black animate-pulse uppercase tracking-widest text-xs">
                    {prefs.language === Language.HINDI ? "जादू हो रहा है..." : "Personalizing Magic..."}
                  </p>
                </MotionDiv>
              ) : (
                <MotionDiv 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={modality}
                  className="prose prose-slate max-w-none"
                >
                  <div className="whitespace-pre-wrap text-slate-700 font-medium">
                    {content}
                  </div>
                  {renderModalityMedia()}
                </MotionDiv>
              )}
            </AnimatePresence>
          </Card>

          <MotionDiv 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center pt-8"
          >
            <Button 
              onClick={startQuiz} 
              disabled={isLoading} 
              variant="primary" 
              className="px-16 py-6 text-2xl rounded-[2.5rem] shadow-2xl hover:scale-105 active:scale-95 transition-all"
            >
              {prefs.language === Language.HINDI ? "तैयार हूँ! 🚀" : "I'm Ready! 🚀"}
            </Button>
          </MotionDiv>
        </div>
      ) : quizFinished ? (
        <Card className="text-center !p-16 space-y-8 animate-in zoom-in duration-500 rounded-[4rem] border-4 border-emerald-100 shadow-2xl">
          <div className="text-9xl drop-shadow-2xl">👑</div>
          <h2 className="text-5xl font-black outfit text-emerald-600 tracking-tighter">
            {prefs.language === Language.HINDI ? "बधाई हो!" : "Legendary!"}
          </h2>
          <p className="text-slate-500 text-2xl font-bold max-w-md mx-auto">
            {prefs.language === Language.HINDI 
              ? `आपने ${topic.title} को बेहतरीन तरीके से सीखा।` 
              : `You've completely mastered ${topic.title}. You're amazing!`}
          </p>
          <Button onClick={onBack} variant="primary" className="mx-auto px-16 py-4 rounded-3xl">
             {prefs.language === Language.HINDI ? "घर वापस" : "Go Home"}
          </Button>
        </Card>
      ) : (
        <div className="space-y-8">
          <div className="flex justify-between items-center bg-white/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/60 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-3xl shadow-inner">
                🧠
              </div>
              <div>
                <h3 className="text-2xl font-black outfit text-slate-800 tracking-tight">
                  {prefs.language === Language.HINDI ? "दिमागी कसरत" : "Brain Flex"}
                </h3>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  {prefs.language === Language.HINDI ? "क्विज़ समय" : "Quiz Time"}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={() => onUpdatePrefs({ ...prefs, timerEnabled: !prefs.timerEnabled })}
                className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2 flex items-center gap-2 ${
                  prefs.timerEnabled 
                    ? 'bg-amber-400 border-amber-300 text-white shadow-lg shadow-amber-100' 
                    : 'bg-white border-slate-100 text-slate-400'
                }`}
              >
                {prefs.timerEnabled ? '🔔' : '🔕'}
                {prefs.timerEnabled 
                  ? (prefs.language === Language.HINDI ? "टाइमर बंद" : "Timer On") 
                  : (prefs.language === Language.HINDI ? "टाइमर चालू" : "Timer Off")}
              </button>

              {prefs.timerEnabled && (
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90">
                    <circle
                      cx="32"
                      cy="32"
                      r="28"
                      stroke="currentColor"
                      strokeWidth="6"
                      fill="transparent"
                      className="text-slate-100"
                    />
                    <motion.circle
                      cx="32"
                      cy="32"
                      r="28"
                      stroke="currentColor"
                      strokeWidth="6"
                      fill="transparent"
                      strokeDasharray="175.93"
                      initial={{ strokeDashoffset: 0 }}
                      animate={{ strokeDashoffset: 175.93 * (1 - timeLeft / totalTime) }}
                      className={`transition-colors duration-500 ${
                        timeLeft < 10 ? 'text-rose-500' : timeLeft < 20 ? 'text-amber-400' : 'text-emerald-500'
                      }`}
                    />
                  </svg>
                  <span className={`absolute text-sm font-black font-mono ${timeLeft < 10 ? 'text-rose-600 animate-pulse' : 'text-slate-700'}`}>
                    {timeLeft}s
                  </span>
                </div>
              )}
            </div>
          </div>

          {prefs.timerEnabled && !quizFinished && (
            <div className="w-full h-4 bg-white/50 rounded-full overflow-hidden border-2 border-white shadow-inner p-1">
              <motion.div 
                initial={{ width: '100%' }}
                animate={{ width: `${(timeLeft / totalTime) * 100}%` }}
                className={`h-full rounded-full transition-colors duration-500 ${
                  timeLeft < 10 ? 'bg-rose-500' : timeLeft < 20 ? 'bg-amber-400' : 'bg-emerald-500'
                }`}
              />
            </div>
          )}
          
          <Card className="!p-10 rounded-[3.5rem] border-4 border-white shadow-2xl relative overflow-hidden bg-white/80 backdrop-blur-xl">
            <AnimatePresence>
              {timerExpired && (
                <MotionDiv 
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  className="absolute inset-0 z-30 bg-rose-500/95 backdrop-blur-xl flex flex-col items-center justify-center text-center p-12 text-white"
                >
                  <motion.div
                    animate={{ rotate: [0, -10, 10, -10, 10, 0], scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="text-9xl mb-6 drop-shadow-2xl"
                  >
                    ⏰
                  </motion.div>
                  <h4 className="text-6xl font-black outfit mb-4 tracking-tighter">
                    {prefs.language === Language.HINDI ? "समय समाप्त!" : "Time's Up!"}
                  </h4>
                  <p className="text-xl font-bold mb-10 opacity-90 max-w-sm">
                    {prefs.language === Language.HINDI 
                      ? "कोई बात नहीं! गहरी सांस लें और फिर से कोशिश करें। आप कर सकते हैं!" 
                      : "No worries! Take a deep breath and try again. You've got this!"}
                  </p>
                  <Button 
                    onClick={resetTimer} 
                    variant="primary" 
                    className="px-12 py-5 text-xl rounded-3xl bg-white text-rose-600 hover:bg-rose-50 shadow-2xl border-none"
                  >
                    {prefs.language === Language.HINDI ? "फिर से प्रयास करें 🔄" : "Try Again 🔄"}
                  </Button>
                </MotionDiv>
              )}
            </AnimatePresence>

            {quiz.length > 0 && (
              <div className="space-y-10">
                <p className="text-3xl font-black text-slate-800 leading-tight">
                  {quiz[currentQuizIndex].question}
                </p>
                <div className="grid grid-cols-1 gap-4">
                  {quiz[currentQuizIndex].options.map((opt: string, i: number) => (
                    <MotionButton
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      key={i}
                      onClick={() => handleQuizAnswer(i)}
                      className="p-6 text-left border-4 border-slate-50 rounded-[2rem] hover:border-emerald-400 hover:bg-emerald-50 transition-all font-black text-xl text-slate-600 hover:text-emerald-700 shadow-sm"
                    >
                      {opt}
                    </MotionButton>
                  ))}
                </div>
                <div className="flex items-center gap-4 p-6 bg-blue-50/50 text-blue-600 rounded-[2rem] text-sm border-2 border-blue-100 shadow-inner">
                  <span className="text-3xl">💡</span>
                  <div>
                    <span className="font-black uppercase tracking-widest text-[10px] block mb-1">
                      {prefs.language === Language.HINDI ? "संकेत" : "Pro Tip"}
                    </span>
                    <span className="font-bold opacity-80">{quiz[currentQuizIndex].hint}</span>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

export default LessonView;
