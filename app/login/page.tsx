'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, Github, Mail, Lock, User, ArrowRight, ShieldCheck, 
  CheckCircle2, AlertCircle, Eye, EyeOff, KeyRound, LogOut, 
  Zap, Code2, Cpu, Check
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import {
  fetchCurrentUser,
  getCurrentUser,
  logoutUser,
  setCurrentUser,
  UserProfile,
} from '@/services/auth';
import { getSafeRedirectPath } from '@/lib/session';

const DEMO_PRESETS = [
  {
    role: 'Lead Engineer',
    email: 'dev@issuelens.ai',
    password: 'password123',
    icon: Code2,
    badge: 'Full Access',
  },
  {
    role: 'DevOps / Admin',
    email: 'admin@issuelens.ai',
    password: 'adminsecret123',
    icon: Cpu,
    badge: 'Admin Specs',
  },
  {
    role: 'Contributor',
    email: 'contributor@issuelens.ai',
    password: 'devpass456',
    icon: Zap,
    badge: 'Developer',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [currentUser, setSessionUser] = useState<UserProfile | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('dev@issuelens.ai');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Status states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('error') || params.get('oauth_error');
    if (oauthError) {
      setError(
        oauthError === 'access_denied' || oauthError === 'cancelled'
          ? 'OAuth authentication was cancelled.'
          : oauthError
      );
    }

    const cached = getCurrentUser();
    if (cached) {
      setSessionUser(cached);
    }

    fetchCurrentUser().then((verifiedUser) => {
      if (!active) return;
      setSessionUser(verifiedUser);
      if (verifiedUser) {
        const target = getSafeRedirectPath(params.get('redirect'), '/dashboard');
        router.replace(target);
      }
    });

    return () => {
      active = false;
    };
  }, [router]);

  const getRedirectTarget = () => {
    if (typeof window === 'undefined') return '/dashboard';
    const params = new URLSearchParams(window.location.search);
    return getSafeRedirectPath(params.get('redirect'), '/dashboard');
  };

  const handleApplyPreset = (preset: typeof DEMO_PRESETS[0]) => {
    setEmail(preset.email);
    setPassword(preset.password);
    setError(null);
    setSuccessMsg(`Loaded preset for ${preset.role}`);
    setTimeout(() => setSuccessMsg(null), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (mode === 'register') {
      if (trimmedName.length < 2) {
        setError('Full name must be at least 2 characters.');
        return;
      }
      if (!emailPattern.test(trimmedEmail)) {
        setError('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
    } else {
      if (!trimmedEmail || !password) {
        setError('Email and password are required.');
        return;
      }
      if (!emailPattern.test(trimmedEmail)) {
        setError('Please enter a valid email address.');
        return;
      }
    }

    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email: trimmedEmail, password, rememberMe }
          : { name: trimmedName, email: trimmedEmail, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      if (data.user) {
        setCurrentUser(data.user);
        setSessionUser(data.user);
        setSuccessMsg(
          mode === 'login'
            ? 'Authentication successful! Redirecting to dashboard...'
            : 'Account created successfully! Redirecting...'
        );
        const target = getRedirectTarget();
        setTimeout(() => {
          router.replace(target);
          router.refresh();
        }, 600);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGitHubOAuth = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ provider: 'github', rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'GitHub authentication failed');
      }
      if (data.user) {
        setCurrentUser(data.user);
        setSessionUser(data.user);
        setSuccessMsg('GitHub authentication verified! Redirecting to dashboard...');
        const target = getRedirectTarget();
        setTimeout(() => {
          router.replace(target);
          router.refresh();
        }, 600);
      }
    } catch (e: any) {
      setError(e?.message || 'GitHub authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleOAuth = async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ provider: 'google', rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Google authentication failed');
      }
      if (data.user) {
        setCurrentUser(data.user);
        setSessionUser(data.user);
        setSuccessMsg('Google Workspace authentication verified! Redirecting to dashboard...');
        const target = getRedirectTarget();
        setTimeout(() => {
          router.replace(target);
          router.refresh();
        }, 600);
      }
    } catch (e: any) {
      setError(e?.message || 'Google authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    await logoutUser();
    setSessionUser(null);
    setSuccessMsg('Signed out successfully.');
    setTimeout(() => setSuccessMsg(null), 2500);
  };

  // Password strength checker for registration mode
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: 'None', color: 'bg-border' };
    if (pass.length < 6) return { score: 1, label: 'Weak', color: 'bg-status-bug' };
    if (pass.length < 10) return { score: 2, label: 'Medium', color: 'bg-accent-blue' };
    return { score: 3, label: 'Strong', color: 'bg-status-success' };
  };

  const passStrength = getPasswordStrength(password);

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-accent-lime/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-blue/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <Link href="/dashboard" className="inline-flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-accent-lime text-background flex items-center justify-center font-bold shadow-glow-lime group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6 text-background fill-background" />
            </div>
            <span className="font-bold text-3xl text-text-primary tracking-tight group-hover:text-accent-lime transition-colors">
              IssueLens
            </span>
          </Link>

          <div>
            <h2 className="text-xl font-bold text-text-primary tracking-tight">
              {mode === 'login' ? 'Welcome back to IssueLens' : 'Create your IssueLens Account'}
            </h2>
            <p className="text-xs text-text-secondary mt-1">
              AI-driven GitHub issue analysis & implementation planner
            </p>
          </div>
        </div>

        {/* Existing Active Session Banner */}
        {currentUser && (
          <div className="bg-card/90 border border-accent-lime/40 rounded-xl p-4 shadow-card flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-accent-lime/20 border border-accent-lime/40 flex items-center justify-center flex-shrink-0 font-bold text-accent-lime font-mono text-sm">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="truncate">
                <div className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                  <span className="truncate">{currentUser.name}</span>
                  <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-accent-lime/20 text-accent-lime border border-accent-lime/30">
                    {currentUser.role || 'user'}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-text-muted truncate">{currentUser.email}</div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <Button
                variant="primary"
                size="sm"
                className="text-xs"
                onClick={() => router.push('/dashboard')}
              >
                Go to Dashboard
              </Button>
              <button
                onClick={handleSignOut}
                title="Sign Out"
                className="p-2 rounded-lg text-text-muted hover:text-status-bug hover:bg-card border border-border hover:border-status-bug/40 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Quick Demo Credentials Presets Bar */}
        <div className="bg-card/60 border border-border rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono text-text-muted uppercase tracking-wider">
            <span className="flex items-center gap-1">
              <KeyRound className="w-3 h-3 text-accent-lime" /> Demo Credentials Presets
            </span>
            <span>Click to autofill</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_PRESETS.map((preset) => {
              const IconComp = preset.icon;
              return (
                <button
                  key={preset.role}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="flex flex-col items-center justify-center p-2 rounded-lg bg-background-secondary border border-border hover:border-accent-lime/50 hover:bg-accent-lime/5 transition-all text-center group"
                >
                  <IconComp className="w-3.5 h-3.5 text-text-muted group-hover:text-accent-lime mb-1" />
                  <span className="text-[10px] font-mono font-medium text-text-primary truncate w-full">
                    {preset.role.split(' ')[0]}
                  </span>
                  <span className="text-[9px] font-mono text-text-muted group-hover:text-accent-lime">
                    {preset.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Auth Mode Switcher Tabs */}
        <div className="bg-background-secondary border border-border p-1 rounded-xl flex">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); setSuccessMsg(null); }}
            className={`flex-1 py-2 text-xs font-mono font-medium rounded-lg transition-all ${
              mode === 'login'
                ? 'bg-card text-accent-lime font-bold shadow-sm border border-accent-lime/30'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); setSuccessMsg(null); }}
            className={`flex-1 py-2 text-xs font-mono font-medium rounded-lg transition-all ${
              mode === 'register'
                ? 'bg-card text-accent-lime font-bold shadow-sm border border-accent-lime/30'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Main Card */}
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-card space-y-6">
          {/* Social OAuth CTAs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              variant="secondary"
              className="w-full justify-center py-2.5 font-mono text-xs border-border hover:border-text-muted text-text-primary"
              onClick={handleGitHubOAuth}
              isLoading={isLoading}
              leftIcon={<Github className="w-4 h-4 text-text-primary" />}
            >
              GitHub
            </Button>
            <button
              type="button"
              onClick={handleGoogleOAuth}
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-border bg-background-secondary hover:bg-card text-text-primary text-xs font-mono font-medium transition-all hover:border-text-muted disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Google</span>
            </button>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-border/80 w-full" />
            <span className="bg-card px-3 text-[10px] font-mono text-text-muted uppercase tracking-wider relative">
              Or with email credentials
            </span>
          </div>

          {error && (
            <div className="bg-status-bug/15 border border-status-bug/30 rounded-xl p-3 text-status-bug text-xs font-mono flex items-center gap-2 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-status-success/15 border border-status-success/30 rounded-xl p-3 text-status-success text-xs font-mono flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
            {mode === 'register' && (
              <div>
                <label className="block text-[10px] uppercase tracking-wider text-text-muted mb-1.5 font-medium">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Devansh Engineer"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-background-secondary border border-border rounded-xl pl-9 pr-4 py-2.5 text-text-primary focus:outline-none focus:border-accent-lime focus:ring-1 focus:ring-accent-lime/40 placeholder:text-text-muted"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-text-muted mb-1.5 font-medium">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-background-secondary border border-border rounded-xl pl-9 pr-4 py-2.5 text-text-primary focus:outline-none focus:border-accent-lime focus:ring-1 focus:ring-accent-lime/40 placeholder:text-text-muted"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] uppercase tracking-wider text-text-muted font-medium">
                  Password
                </label>
                {mode === 'login' && (
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setError(null);
                      setSuccessMsg('Password recovery is not configured for local accounts. Please use a demo preset or contact your administrator.');
                    }}
                    className="text-[10px] text-accent-lime hover:underline"
                  >
                    Forgot password?
                  </a>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-background-secondary border border-border rounded-xl pl-9 pr-10 py-2.5 text-text-primary focus:outline-none focus:border-accent-lime focus:ring-1 focus:ring-accent-lime/40 placeholder:text-text-muted"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password strength meter for registration */}
              {mode === 'register' && password && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-[9px] text-text-muted">
                    <span>Password Strength</span>
                    <span className="font-semibold">{passStrength.label}</span>
                  </div>
                  <div className="h-1 w-full bg-background-secondary rounded-full overflow-hidden flex gap-1">
                    <div className={`h-full flex-1 transition-all ${passStrength.score >= 1 ? passStrength.color : 'bg-border'}`} />
                    <div className={`h-full flex-1 transition-all ${passStrength.score >= 2 ? passStrength.color : 'bg-border'}`} />
                    <div className={`h-full flex-1 transition-all ${passStrength.score >= 3 ? passStrength.color : 'bg-border'}`} />
                  </div>
                </div>
              )}
            </div>

            {mode === 'login' && (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-accent-lime rounded border-border cursor-pointer"
                />
                <label htmlFor="remember" className="text-text-secondary text-[11px] cursor-pointer">
                  Remember this device for 30 days
                </label>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              className="w-full py-3 mt-2 font-semibold"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {mode === 'login' ? 'Sign In →' : 'Create Account →'}
            </Button>
          </form>
        </div>

        {/* Footer Security Notice */}
        <div className="text-center text-[11px] font-mono text-text-muted flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-status-success" />
          <span>Encrypted Session • Rate-Limit Protected</span>
        </div>
      </div>
    </div>
  );
}

