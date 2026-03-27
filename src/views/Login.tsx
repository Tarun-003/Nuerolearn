import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGoogleLogin } from '@react-oauth/google';

interface LoginProps {
  onLogin: (name?: string, email?: string) => void;
}

type AuthMode = 'login' | 'signup' | 'forgot';

// Google OAuth Button — triggers real Google account chooser
function GoogleLoginButton({ onLoginSuccess }: { onLoginSuccess: (name: string, email: string) => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const login = useGoogleLogin({
    flow: 'implicit',
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        // Fetch the user's profile info using the access token
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        const profile = await res.json();
        onLoginSuccess(profile.name || profile.email, profile.email);
      } catch {
        setError('Failed to fetch profile. Please try again.');
        setLoading(false);
      }
    },
    onError: () => {
      setError('Google sign-in was cancelled or failed.');
      setLoading(false);
    },
    onNonOAuthError: () => {
      setError('Popup was blocked. Please allow popups for this site.');
      setLoading(false);
    },
  });

  return (
    <div className="mt-4 space-y-2">
      <button
        onClick={() => { setError(''); setLoading(true); login(); }}
        disabled={loading}
        className="w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-xl border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all font-semibold text-slate-700 shadow-sm hover:shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <svg className="animate-spin w-5 h-5 text-slate-400" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Redirecting to Google…
          </>
        ) : (
          <>
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Continue with Google
          </>
        )}
      </button>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-red-500 text-center font-medium"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}

export default function Login({ onLogin }: LoginProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [dyslexiaOn, setDyslexiaOn] = useState(false);
  const [adhdOn, setAdhdOn] = useState(false);

  // --- Signup form state ---
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupDone, setSignupDone] = useState(false);

  // --- Forgot password state ---
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const containerFont = dyslexiaOn ? 'font-sans' : 'font-display';
  const highContrast = adhdOn ? 'bg-yellow-50' : 'bg-background-light';

  return (
    <div className={`min-h-screen flex flex-col ${containerFont} ${highContrast}`}>
      <header className="w-full px-6 md:px-12 py-6 flex items-center justify-between border-b border-slate-200 bg-white">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary rounded-lg text-white">
            <span className="material-symbols-outlined text-2xl">neurology</span>
          </div>
          <h2 className="text-primary text-xl font-bold tracking-tight">Neuro-Adaptive</h2>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <a href="#" className="text-slate-600 hover:text-primary font-medium transition-colors">Research</a>
          <a href="#" className="text-slate-600 hover:text-primary font-medium transition-colors">Resources</a>
          <button className="bg-primary/10 text-primary px-6 py-2.5 rounded-lg font-semibold hover:bg-primary/20 transition-all">Support</button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] -z-10"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] -z-10"></div>

        <div className="w-full max-w-[480px] z-10">
          <AnimatePresence mode="wait">

            {/* ===== LOGIN ===== */}
            {mode === 'login' && (
              <motion.div key="login" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
                <div className="bg-white rounded-2xl p-8 md:p-10 mb-6 shadow-xl shadow-slate-200/50 border border-slate-100">
                  <div className="mb-8">
                    <h1 className="text-3xl font-black text-slate-900 mb-2">Welcome Back</h1>
                    <p className="text-slate-500 font-medium">Enter your credentials to access your personalized learning space.</p>
                  </div>
                  <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); onLogin('Alex Johnson', 'scholar@neuro.edu'); }}>
                    <div className="space-y-2">
                      <label className="text-slate-700 font-bold text-sm block ml-1">Email</label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">mail</span>
                        <input type="email" className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="name@example.com" defaultValue="scholar@neuro.edu" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center px-1">
                        <label className="text-slate-700 font-bold text-sm">Password</label>
                        <button type="button" onClick={() => setMode('forgot')} className="text-primary text-sm font-semibold hover:underline">Forgot Password?</button>
                      </div>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">lock</span>
                        <input type={showPassword ? 'text' : 'password'} className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="••••••••" defaultValue="password123" />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                          <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                        </button>
                      </div>
                    </div>
                    <div className="pt-2">
                      <button type="submit" className="w-full bg-primary text-white py-4 px-6 rounded-xl font-bold text-lg shadow-[0_4px_0_0_#0d1e63] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#0d1e63] active:translate-y-[4px] active:shadow-none transition-all duration-75">
                        Login to Dashboard
                      </button>
                    </div>
                  </form>

                  {/* OR Divider */}
                  <div className="flex items-center gap-3 mt-6">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-xs text-slate-400 font-medium">OR</span>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>

                  {/* Real Google OAuth Button */}
                  <GoogleLoginButton onLoginSuccess={(name, email) => onLogin(name, email)} />

                  <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col items-center gap-4">
                    <p className="text-slate-500">Don't have an account yet?</p>
                    <button onClick={() => setMode('signup')} className="w-full py-3 px-6 rounded-xl border-2 border-primary/20 text-primary font-bold hover:bg-primary/5 transition-colors">
                      Create Student Account
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ===== FORGOT PASSWORD ===== */}
            {mode === 'forgot' && (
              <motion.div key="forgot" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
                <div className="bg-white rounded-2xl p-8 md:p-10 mb-6 shadow-xl shadow-slate-200/50 border border-slate-100">
                  <button onClick={() => { setMode('login'); setForgotSent(false); setForgotEmail(''); }} className="flex items-center gap-1 text-slate-500 hover:text-primary mb-6 text-sm font-semibold transition-colors">
                    <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Login
                  </button>
                  <div className="mb-8">
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                      <span className="material-symbols-outlined text-3xl text-primary">lock_reset</span>
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2">Reset Password</h1>
                    <p className="text-slate-500">Enter your email and we'll send you a link to reset your password.</p>
                  </div>
                  <AnimatePresence mode="wait">
                    {!forgotSent ? (
                      <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (forgotEmail) setForgotSent(true); }}>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">mail</span>
                          <input type="email" required value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="name@example.com" />
                        </div>
                        <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-[0_4px_0_0_#0d1e63] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#0d1e63] active:translate-y-[4px] active:shadow-none transition-all duration-75">
                          Send Reset Link
                        </button>
                      </motion.form>
                    ) : (
                      <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <span className="material-symbols-outlined text-3xl text-green-600">mark_email_read</span>
                        </div>
                        <h3 className="font-bold text-lg text-slate-900 mb-1">Check your inbox!</h3>
                        <p className="text-slate-500 text-sm">We sent a reset link to <span className="font-bold text-primary">{forgotEmail}</span>. It expires in 30 minutes.</p>
                        <button onClick={() => { setMode('login'); setForgotSent(false); setForgotEmail(''); }} className="mt-6 text-primary font-semibold hover:underline text-sm">Return to Login</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* ===== SIGNUP ===== */}
            {mode === 'signup' && (
              <motion.div key="signup" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
                <div className="bg-white rounded-2xl p-8 md:p-10 mb-6 shadow-xl shadow-slate-200/50 border border-slate-100">
                  <button onClick={() => { setMode('login'); setSignupDone(false); }} className="flex items-center gap-1 text-slate-500 hover:text-primary mb-6 text-sm font-semibold transition-colors">
                    <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Login
                  </button>
                  <div className="mb-8">
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                      <span className="material-symbols-outlined text-3xl text-primary">school</span>
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2">Create Account</h1>
                    <p className="text-slate-500">Join thousands of students with your personalized neuro-adaptive profile.</p>
                  </div>
                  <AnimatePresence mode="wait">
                    {!signupDone ? (
                      <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (signupName && signupEmail && signupPassword) setSignupDone(true); }}>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">person</span>
                          <input type="text" required value={signupName} onChange={e => setSignupName(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="Full Name" />
                        </div>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">mail</span>
                          <input type="email" required value={signupEmail} onChange={e => setSignupEmail(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="name@example.com" />
                        </div>
                        <div className="relative">
                          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">lock</span>
                          <input type={showPassword ? 'text' : 'password'} required value={signupPassword} onChange={e => setSignupPassword(e.target.value)} minLength={6} className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 outline-none" placeholder="Create password (min 6 chars)" />
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                            <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                          </button>
                        </div>

                        {/* Google sign-up option */}
                        <div className="flex items-center gap-3 pt-2">
                          <div className="flex-1 h-px bg-slate-200" />
                          <span className="text-xs text-slate-400 font-medium">OR</span>
                          <div className="flex-1 h-px bg-slate-200" />
                        </div>
                        <GoogleLoginButton onLoginSuccess={(name, email) => onLogin(name, email)} />

                        <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-[0_4px_0_0_#0d1e63] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#0d1e63] active:translate-y-[4px] active:shadow-none transition-all duration-75">
                          Create My Account
                        </button>
                      </motion.form>
                    ) : (
                      <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <span className="material-symbols-outlined text-3xl text-green-600">celebration</span>
                        </div>
                        <h3 className="font-bold text-lg text-slate-900 mb-1">Account Created! 🎉</h3>
                        <p className="text-slate-500 text-sm">Welcome, <span className="font-bold text-primary">{signupName}</span>! Your neuro-adaptive profile has been configured.</p>
                        <button onClick={() => onLogin(signupName, signupEmail)} className="mt-6 w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors">Go to Dashboard</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Accessibility Quick-Adjust (shown on all auth modes) */}
          <div className="bg-white/80 border border-slate-200 rounded-2xl p-6 shadow-sm backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary">accessibility_new</span>
              <h3 className="font-bold text-slate-800">Accessibility Quick-Adjust</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setDyslexiaOn(!dyslexiaOn)}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg border transition-all group ${dyslexiaOn ? 'border-primary bg-primary/5 text-primary' : 'bg-white border-slate-200 hover:border-primary/50'}`}
              >
                <span className={`material-symbols-outlined transition-colors ${dyslexiaOn ? 'text-primary' : 'text-slate-400 group-hover:text-primary'}`}>font_download</span>
                <span className={`text-sm font-bold ${dyslexiaOn ? 'text-primary' : 'text-slate-600'}`}>Dyslexia Font</span>
                {dyslexiaOn && <span className="material-symbols-outlined text-xs text-primary">check_circle</span>}
              </button>
              <button
                onClick={() => setAdhdOn(!adhdOn)}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg border transition-all group ${adhdOn ? 'border-primary bg-primary/5 text-primary' : 'bg-white border-slate-200 hover:border-primary/50'}`}
              >
                <span className={`material-symbols-outlined transition-colors ${adhdOn ? 'text-primary' : 'text-slate-400 group-hover:text-primary'}`}>view_agenda</span>
                <span className={`text-sm font-bold ${adhdOn ? 'text-primary' : 'text-slate-600'}`}>ADHD Mode</span>
                {adhdOn && <span className="material-symbols-outlined text-xs text-primary">check_circle</span>}
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-4 text-center italic">Adjust UI settings before logging in for a better experience.</p>
          </div>
        </div>
      </main>

      <footer className="p-8 text-center bg-white border-t border-slate-200 z-10">
        <p className="text-slate-400 text-sm">© 2026 Neuro-Adaptive Learning Systems. Designed for every mind.</p>
      </footer>
    </div>
  );
}
