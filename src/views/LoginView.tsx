
import React, { useState } from 'react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { UserRole } from '../types';
import { signInWithGoogle, loginWithEmail, signupWithEmail, updateProfile } from '../firebase';

interface LoginViewProps {
  onLogin: (role: UserRole, isNewUser?: boolean, name?: string) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'admin'>('login');
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      await signInWithGoogle();
      onLogin(role, false, undefined);
    } catch (error) {
      console.error("Login failed:", error);
      alert("Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (mode === 'signup') {
        const userCredential = await signupWithEmail(email, password);
        await updateProfile(userCredential.user, { displayName: name });
        onLogin(role, true, name);
      } else {
        await loginWithEmail(email, password);
        onLogin(role, false, undefined);
      }
    } catch (error: any) {
      console.error("Auth failed:", error);
      alert(error.message || "Authentication failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = adminUsername.trim();
    const pass = adminPassword.trim();
    console.log('Attempting admin login with:', user);
    if (user === 'shivam' && pass === 'shivam') {
      console.log('Admin credentials matched');
      onLogin(UserRole.ADMIN, false, undefined);
    } else {
      console.warn('Invalid admin credentials');
      alert("Invalid admin credentials");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8 text-center">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 bg-emerald-400 rounded-2xl flex items-center justify-center text-white font-bold text-3xl mb-4">N</div>
          <h1 className="text-4xl font-bold text-slate-800 tracking-tight">NeuroLearn</h1>
          <p className="text-slate-500 mt-2">Personalized learning for every brain.</p>
        </div>

        <div className="flex justify-center gap-2 mb-4">
          <button 
            onClick={() => setMode('login')}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${mode === 'login' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-500 border border-slate-200'}`}
          >
            Login
          </button>
          <button 
            onClick={() => setMode('signup')}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${mode === 'signup' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-500 border border-slate-200'}`}
          >
            Signup
          </button>
          <button 
            onClick={() => setMode('admin')}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${mode === 'admin' ? 'bg-emerald-500 text-white' : 'bg-white text-slate-500 border border-slate-200'}`}
          >
            Admin
          </button>
        </div>

        <Card className="!p-8 shadow-xl border-t-4 border-emerald-400">
          {mode === 'admin' ? (
            <form onSubmit={handleAdminLogin} className="space-y-4 text-left">
              <div className="bg-emerald-50 border-2 border-emerald-100 p-4 rounded-2xl mb-6">
                <h2 className="text-xl font-black text-emerald-800 mb-1">Admin Access</h2>
                <p className="text-xs text-emerald-600 font-bold italic">
                  Use <span className="underline decoration-2">shivam</span> for both username and password.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
                <input 
                  type="text" 
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-400 outline-none transition-all"
                  placeholder="Admin username"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input 
                  type="password" 
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-400 outline-none transition-all"
                  placeholder="Admin password"
                  required
                />
              </div>
              <Button type="submit" variant="primary" className="w-full">
                Enter Admin Dashboard
              </Button>
            </form>
          ) : (
            <div className="space-y-6 text-left">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Continue as:</label>
                <div className="grid grid-cols-2 gap-3">
                  {[UserRole.STUDENT, UserRole.TEACHER].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`
                        py-2 px-1 rounded-lg text-xs font-bold transition-all
                        ${role === r ? 'bg-emerald-400 text-white shadow-md' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}
                      `}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-400 outline-none transition-all"
                      placeholder="Your name"
                      required
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-400 outline-none transition-all"
                    placeholder="email@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-400 outline-none transition-all"
                    placeholder="••••••••"
                    required
                  />
                </div>
                <Button 
                  type="submit" 
                  variant="primary" 
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? "Processing..." : mode === 'signup' ? "Create Account" : "Login"}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-400 font-bold">Or continue with</span></div>
              </div>

              <Button 
                onClick={handleGoogleLogin} 
                variant="secondary" 
                className="w-full flex items-center justify-center gap-3 border-slate-200"
                disabled={isLoading}
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5 bg-white rounded-full p-0.5" alt="Google" />
                Google
              </Button>
            </div>
          )}
        </Card>
        
        <p className="text-sm text-slate-400">
          Accessibility focused design. Use Tab and Enter to navigate.
        </p>
      </div>
    </div>
  );
};

export default LoginView;
