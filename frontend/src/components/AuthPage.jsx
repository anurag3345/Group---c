import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Languages,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { api } from '../api/client';

function evaluatePasswordStrength(password) {
  if (!password) return { score: 0, label: 'Enter password', color: 'bg-slate-200' };
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3 || score === 4) return { score: 4, label: 'Good', color: 'bg-teal-500' };
  return { score: 5, label: 'Strong', color: 'bg-emerald-600' };
}

export default function AuthPage({ onAuthSuccess }) {
  const [tab, setTab] = useState('login');
  const [identifier, setIdentifier] = useState('aarav.sharma@polyglot.edu.np');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showLoginPw, setShowLoginPw] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [preferredTarget, setPreferredTarget] = useState('ja');
  const [explanationLang, setExplanationLang] = useState('ne');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoNote, setInfoNote] = useState('');

  const strength = useMemo(() => evaluatePasswordStrength(regPassword), [regPassword]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setInfoNote('');
    setLoading(true);
    try {
      const data = await api.auth.login({
        identifier,
        password: loginPassword,
        remember_me: rememberMe,
      });
      onAuthSuccess(data.access_token, data.user, rememberMe);
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setInfoNote('');
    setLoading(true);
    try {
      const data = await api.auth.register({
        full_name: fullName,
        email,
        password: regPassword,
        preferred_target_language: preferredTarget,
        explanation_language: explanationLang,
      });
      onAuthSuccess(data.access_token, data.user, true);
    } catch (err) {
      setError(err.message || 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setInfoNote('');
    setLoading(true);
    try {
      const data = await api.auth.demo();
      onAuthSuccess(data.access_token, data.user, true);
    } catch (err) {
      setError(err.message || 'Demo login failed. Is the FastAPI backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-200/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Gradient Hero Panel */}
        <div className="lg:col-span-5 polyglot-gradient text-white p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-7">
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold leading-tight">Polyglot AI</h1>
                <p className="text-xs text-indigo-100/90">Multilingual Learning Assistant</p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-medium mb-6">
              <Languages className="w-3.5 h-3.5" />
              <span>5 Languages • Gemini + Groq AI</span>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight leading-tight mb-4">
              Master Languages, Study PDFs &amp; Ace Interviews.
            </h2>
            <p className="text-sm text-indigo-100/90 leading-relaxed mb-8">
              An all-in-one AI study companion supporting English, Japanese, Korean, Spanish, and Nepali explanations.
            </p>

            <div className="space-y-3">
              {[
                {
                  title: 'Grammar & Vocabulary Studio',
                  desc: 'Token breakdowns & tiered quizzes (Easy/Medium/Hard)',
                },
                {
                  title: 'Smart PDF Study Kit',
                  desc: 'Instant summaries, 5 key terms & 5 interactive MCQs',
                },
                {
                  title: 'AI Conversation & Interview Coach',
                  desc: 'Real-time voice & text feedback on grammar & clarity',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm"
                >
                  <CheckCircle2 className="w-4 h-4 text-teal-200 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-white">{item.title}</p>
                    <p className="text-[11px] text-indigo-100/85 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-indigo-100/80 pt-8 mt-8 border-t border-white/15">
            <span>React + FastAPI + SQLite</span>
            <span>v1.0 Student Edition</span>
          </div>
        </div>

        {/* Right Auth Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto">
            {/* Segmented Tab Switcher */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 mb-7">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setError('');
                  setInfoNote('');
                }}
                className={`py-2.5 text-sm font-semibold rounded-lg transition ${
                  tab === 'login'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In (Login)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setError('');
                  setInfoNote('');
                }}
                className={`py-2.5 text-sm font-semibold rounded-lg transition ${
                  tab === 'register'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}
            {infoNote && (
              <div className="mb-4 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs font-medium text-teal-800">
                {infoNote}
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Welcome back</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Sign in to resume your saved vocabulary, PDFs, and AI coaching sessions.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email or Username
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="aarav.sharma@polyglot.edu.np"
                      className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={() =>
                        setInfoNote(
                          'Demo credentials: aarav.sharma@polyglot.edu.np / PolyglotDemo123! — or click "Demo Student Login" below.'
                        )
                      }
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showLoginPw ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Toggle password visibility"
                    >
                      {showLoginPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Keep me signed in on this device</span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm shadow-indigo-200 transition cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{loading ? 'Signing In...' : 'Sign In to Workspace'}</span>
                </button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200" />
                  </div>
                  <div className="relative flex justify-center text-[11px] text-slate-400">
                    <span className="bg-white px-3">or quick access</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleDemoLogin}
                    className="py-2.5 px-3 rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100/70 text-teal-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                    <span>Demo Student Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoNote(
                        'Google OAuth is not configured for local dev. Use "Demo Student Login" or create a local SQLite account.'
                      )
                    }
                    className="py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <span className="font-bold text-rose-500">G</span>
                    <span>Continue with Google</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Create your student account</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Personalize your target language and explanation language preferences.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Aarav Sharma"
                      className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@college.edu.np"
                      className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showRegPw ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create a strong password"
                      className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Toggle password visibility"
                    >
                      {showRegPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 grid grid-cols-5 gap-1">
                      {[1, 2, 3, 4, 5].map((segment) => (
                        <div
                          key={segment}
                          className={`h-1 rounded-full transition-colors ${
                            strength.score >= segment ? strength.color : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 min-w-[78px] text-right">
                      {strength.label}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Preferred Target Language
                    </label>
                    <select
                      value={preferredTarget}
                      onChange={(e) => setPreferredTarget(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    >
                      <option value="ja">JP Japanese (日本語)</option>
                      <option value="ko">KR Korean (한국어)</option>
                      <option value="es">ES Spanish (Español)</option>
                      <option value="en">US English</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Explain Concepts In
                    </label>
                    <select
                      value={explanationLang}
                      onChange={(e) => setExplanationLang(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    >
                      <option value="ne">NP नेपाली (Nepali)</option>
                      <option value="en">GB EN (English)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl polyglot-btn-gradient hover:opacity-95 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{loading ? 'Creating Account...' : 'Create Account & Start Learning'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
