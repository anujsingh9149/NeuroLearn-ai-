
import React, { useState, useEffect } from 'react';
import { UserProfile, AgeGroup, LearningTopic, UserPreferences, Language, UserRole } from './types';
import { DEFAULT_USER } from './constants';
import { AccessibilityToolbar } from './components/AccessibilityToolbar';
import AgeSelectionView from './views/AgeSelectionView';
import LearningHubView from './views/LearningHubView';
import LessonView from './views/LessonView';
import CategoryTopicsView from './views/CategoryTopicsView';
import LoginView from './views/LoginView';
import AdminDashboardView from './views/AdminDashboardView';
import ErrorBoundary from './components/ErrorBoundary';
import { AiAssistant } from './components/AiAssistant';
import { auth, db, onAuthStateChanged, doc, getDoc, setDoc, onSnapshot, logout } from './firebase';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [hasSelectedAge, setHasSelectedAge] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<LearningTopic | null>(null);
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);

  console.log('App Render: User Role =', user?.role, 'Auth Ready =', isAuthReady);

  useEffect(() => {
    const checkApiKey = async () => {
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(selected);
      }
    };
    checkApiKey();
  }, []);

  useEffect(() => {
    // Backend health check
    fetch('/api/health')
      .then(res => res.json())
      .then(data => console.log('Backend status:', data))
      .catch(err => console.error('Backend connection failed:', err));

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('Auth state changed:', firebaseUser?.uid);
      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          setUser(userDoc.data() as UserProfile);
          setHasSelectedAge(true);
        } else {
          // New user will be initialized via handleLogin
        }
      } else {
        // Check if we have a local admin session (for the "shivam" case)
        const localAdmin = localStorage.getItem('admin_session');
        if (localAdmin) {
          console.log('Restoring local admin session');
          setUser(JSON.parse(localAdmin));
        } else {
          setUser(null);
          setHasSelectedAge(false);
        }
      }
      setIsAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  // Real-time sync for user profile
  useEffect(() => {
    if (user?.id && user.id !== 'guest' && user.id !== 'admin-shivam') {
      const unsubscribe = onSnapshot(doc(db, 'users', user.id), (doc) => {
        if (doc.exists()) {
          setUser(doc.data() as UserProfile);
        }
      });
      return () => unsubscribe();
    }
  }, [user?.id]);

  const handleLogin = async (role: UserRole, isNewUser?: boolean, name?: string) => {
    console.log('Handling login for role:', role);
    // Special case for admin "shivam"
    if (role === UserRole.ADMIN && !auth.currentUser) {
      const adminUser: UserProfile = {
        ...DEFAULT_USER,
        id: 'admin-shivam',
        name: 'Admin Shivam',
        role: UserRole.ADMIN,
        email: 'admin@neurolearn.com'
      };
      console.log('Setting admin user state');
      setUser(adminUser);
      localStorage.setItem('admin_session', JSON.stringify(adminUser));
      return;
    }

    if (auth.currentUser) {
      const firebaseUser = auth.currentUser;
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userDocRef);
      
      let userData: UserProfile;
      if (userDoc.exists()) {
        userData = { ...(userDoc.data() as UserProfile), role };
      } else {
        userData = {
          ...DEFAULT_USER,
          id: firebaseUser.uid,
          name: name || firebaseUser.displayName || 'Learner',
          email: firebaseUser.email || '',
          avatar: firebaseUser.photoURL || DEFAULT_USER.avatar,
          role: role
        };
      }
      
      setUser(userData);
      await setDoc(userDocRef, userData);
      if (role !== UserRole.ADMIN) {
        setHasSelectedAge(true);
      }
    }
  };

  const handleLogout = async () => {
    console.log('Logging out');
    localStorage.removeItem('admin_session');
    await logout();
    setUser(null);
    setHasSelectedAge(false);
    setSelectedTopic(null);
    setSelectedCategory(null);
  };

  const updatePrefs = async (newPrefs: UserPreferences) => {
    if (user) {
      const updatedUser = { ...user, preferences: newPrefs };
      setUser(updatedUser);
      if (user.id !== 'guest' && user.id !== 'admin-shivam') {
        await setDoc(doc(db, 'users', user.id), updatedUser);
      }
    }
  };

  const setAgeGroup = async (age: AgeGroup) => {
    if (user) {
      const newPrefs = { ...user.preferences, ageGroup: age };
      await updatePrefs(newPrefs);
      setHasSelectedAge(true);
    }
  };

  const getThemeColors = () => {
    if (!user) return "from-slate-100 to-slate-200";
    if (user.preferences.highContrast) return "from-slate-900 to-slate-950";
    if (user.role === UserRole.ADMIN) return "from-slate-800 to-slate-900";
    
    switch(user.preferences.ageGroup) {
      case AgeGroup.CHILD: return "from-orange-100 via-rose-50 to-amber-50";
      case AgeGroup.TEEN: return "from-purple-100 via-indigo-50 to-cyan-50";
      case AgeGroup.ADULT: return "from-teal-50 via-emerald-50 to-indigo-50";
      default: return "from-slate-100 to-slate-200";
    }
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!hasApiKey) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center space-y-6">
        <div className="w-24 h-24 bg-amber-100 text-amber-600 rounded-[2rem] flex items-center justify-center text-5xl shadow-2xl shadow-amber-200/50 animate-bounce">
          🔑
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-slate-800 tracking-tighter outfit">API Key Required</h1>
          <p className="text-slate-500 max-w-md font-bold text-lg leading-relaxed">
            To unlock the full magic of NeuroLearn, including educational videos and high-quality images, please select your API key.
          </p>
        </div>
        <button 
          onClick={async () => {
            if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
              await window.aistudio.openSelectKey();
              setHasApiKey(true); // Assume success as per instructions
            }
          }}
          className="px-12 py-5 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xl rounded-[2rem] shadow-2xl shadow-emerald-200 transition-all active:scale-95 hover:scale-105"
        >
          Select API Key 🚀
        </button>
        <div className="pt-4">
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-emerald-500 underline decoration-2 underline-offset-4"
          >
            Learn about Gemini API billing
          </a>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <ErrorBoundary>
      <div className={`min-h-screen transition-all duration-1000 ${
        user.preferences.highContrast ? 'bg-slate-950 text-white' : `bg-gradient-to-br ${getThemeColors()}`
      } ${user.preferences.dyslexiaFont ? 'dyslexia-font' : ''}`}>
        
        {/* Admin Layout */}
        {user.role === UserRole.ADMIN ? (
          <>
            <header className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shadow-lg sticky top-0 z-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center font-black">NL</div>
                <h1 className="text-xl font-black tracking-tight">Admin <span className="text-emerald-400">Panel</span></h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-[10px] font-bold">S</div>
                  <span className="text-xs font-bold text-slate-300">{user.name}</span>
                </div>
                <button 
                  onClick={handleLogout} 
                  className="text-sm font-bold bg-rose-500 hover:bg-rose-600 px-4 py-2 rounded-xl transition-all shadow-lg shadow-rose-900/20 active:scale-95"
                >
                  Logout
                </button>
              </div>
            </header>
            <main className="max-w-6xl mx-auto px-6 py-12">
              <AdminDashboardView onLogout={handleLogout} />
            </main>
          </>
        ) : (
          /* User Layout */
          <>
            <header className={`sticky top-0 z-40 px-6 py-4 flex justify-between items-center transition-all ${
              user.preferences.highContrast ? 'bg-slate-900 border-b border-slate-800' : 'bg-white/40 backdrop-blur-xl border-b border-white/40 shadow-sm'
            }`}>
              <div 
                className="flex items-center gap-3 cursor-pointer group" 
                onClick={() => {
                  setSelectedTopic(null);
                  setSelectedCategory(null);
                }}
              >
                <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl group-hover:rotate-6 transition-transform">
                  NL
                </div>
                <div>
                  <h1 className={`text-2xl font-black outfit tracking-tighter ${
                    user.preferences.highContrast ? 'text-white' : 'text-slate-800'
                  }`}>
                    Neuro<span className="text-emerald-500">Learn</span>
                  </h1>
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                {hasSelectedAge && (
                  <button 
                    onClick={() => setHasSelectedAge(false)}
                    className="px-4 py-2 rounded-2xl bg-white/60 hover:bg-white border border-white shadow-sm text-[10px] font-black uppercase tracking-widest text-emerald-600 transition-all active:scale-95 hidden md:block"
                  >
                    Mode: {user.preferences.ageGroup} 🔄
                  </button>
                )}
                
                <div className="flex items-center gap-4 bg-white/60 backdrop-blur-md p-1.5 pr-4 rounded-full border border-white shadow-sm hover:shadow-md transition-all group">
                  <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm ring-2 ring-emerald-400 ring-offset-2 shrink-0">
                    <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-xs font-black ${user.preferences.highContrast ? 'text-white' : 'text-slate-800'}`}>{user.name}</span>
                    <button 
                      onClick={handleLogout}
                      className="text-[10px] font-black text-rose-500 hover:text-rose-600 transition-colors flex items-center gap-1 uppercase tracking-widest"
                    >
                      <span>Logout</span>
                      <span className="text-xs">🚪</span>
                    </button>
                  </div>
                </div>
              </div>
            </header>

            <main className="max-w-6xl mx-auto px-6 py-12 relative z-10">
              {!hasSelectedAge ? (
                <AgeSelectionView onSelect={setAgeGroup} />
              ) : selectedTopic ? (
                <LessonView 
                  topic={selectedTopic} 
                  prefs={user.preferences} 
                  onUpdatePrefs={updatePrefs}
                  onBack={() => setSelectedTopic(null)} 
                  onLogout={handleLogout}
                />
              ) : selectedCategory ? (
                <CategoryTopicsView 
                  category={selectedCategory}
                  onSelectTopic={setSelectedTopic}
                  onBack={() => setSelectedCategory(null)}
                  language={user.preferences.language}
                />
              ) : (
                <LearningHubView 
                  ageGroup={user.preferences.ageGroup} 
                  language={user.preferences.language}
                  onSelectCategory={setSelectedCategory} 
                />
              )}
            </main>

            <AccessibilityToolbar prefs={user.preferences} setPrefs={updatePrefs} />
            <AiAssistant />
          </>
        )}
      </div>
    </ErrorBoundary>
  );
};

export default App;
