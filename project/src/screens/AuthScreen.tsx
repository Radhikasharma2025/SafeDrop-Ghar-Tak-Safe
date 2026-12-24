import { useState, FormEvent } from 'react';
import { Shield, Mail, Lock, User, Phone, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

type AuthMode = 'login' | 'register';

export default function AuthScreen() {
  const { signIn, signUp, enterDemoMode } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register') {
      if (name.trim().length < 2) return setError('Please enter your name.');
      if (mobile.trim().length < 7) return setError('Please enter a valid mobile number.');
      if (password.length < 6) return setError('Password must be at least 6 characters.');
    }

    if (!email.includes('@')) return setError('Please enter a valid email address.');

    setLoading(true);
    const result =
      mode === 'login'
        ? await signIn(email, password)
        : await signUp(email, password, name, mobile);
    setLoading(false);

    if (result.error) {
      setError(result.error);
    }
  };

  const handleDemo = () => {
    setError(null);
    enterDemoMode();
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left panel – branding */}
      <div className="lg:w-2/5 bg-navy-900 text-white p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-teal-500/10 rounded-full -translate-y-1/3 translate-x-1/3 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-500/5 rounded-full translate-y-1/3 -translate-x-1/3 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-xl bg-teal-600 flex items-center justify-center shadow-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">SafeDrop</h1>
              <p className="text-xs text-teal-300">Ghar Tak Safe</p>
            </div>
          </div>

          <div className="hidden lg:block mt-16">
            <h2 className="text-3xl font-bold leading-tight mb-4">
              Reach Safe.
              <br />
              Stay Connected.
            </h2>
            <p className="text-navy-200 text-sm leading-relaxed max-w-sm">
              A voluntary journey-safety assistant that checks on you when something unusual happens on your route.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-8 lg:mt-0">
          <div className="rounded-xl bg-white/5 border border-white/10 p-4">
            <p className="text-xs text-navy-200 leading-relaxed">
              SafeDrop is a prototype for journey safety assistance. It does not guarantee personal safety or replace local emergency services.
            </p>
          </div>
        </div>
      </div>

      {/* Right panel – form */}
      <div className="lg:w-3/5 flex items-center justify-center p-6 lg:p-12 bg-navy-50">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-navy-900">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-sm text-navy-500 mt-1">
              {mode === 'login'
                ? 'Sign in to manage your safe journeys.'
                : 'Set up your profile to start safe journeys.'}
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 animate-fade-in">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="label-text" htmlFor="name">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-300" />
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field pl-10"
                    placeholder="Enter your name"
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label-text" htmlFor="email">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-300" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="label-text" htmlFor="mobile">Mobile Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-300" />
                  <input
                    id="mobile"
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="input-field pl-10"
                    placeholder="+91 98765 43210"
                    autoComplete="tel"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label-text" htmlFor="password">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-300" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10 pr-10"
                  placeholder="At least 6 characters"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-300 hover:text-navy-500"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-navy-200" />
            <span className="text-xs text-navy-400 font-medium">OR</span>
            <div className="flex-1 h-px bg-navy-200" />
          </div>

          <button onClick={handleDemo} className="btn-secondary w-full">
            <Shield className="w-4 h-4" />
            Try Demo Mode (No Sign-up)
          </button>

          <p className="text-center text-sm text-navy-500 mt-6">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError(null);
              }}
              className="text-teal-600 font-semibold hover:text-teal-700"
            >
              {mode === 'login' ? 'Register' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
