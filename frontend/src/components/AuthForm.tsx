import React, { useState } from 'react';
import { useBoardStore } from '../store/useBoardStore';
import * as api from '../api/index';

interface AuthFormProps {
  isLogin: boolean;
  onSuccess?: () => void;
  onSwitchMode?: () => void;
  onClose?: () => void;
}

const inputClass =
  'w-full bg-white/80 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-sm px-4 py-3 rounded-xl focus:outline-none transition-all font-sans placeholder:text-slate-400';

export const AuthForm: React.FC<AuthFormProps> = ({
  isLogin,
  onSuccess,
  onSwitchMode,
  onClose
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const setAuth = useBoardStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setErr('');
    setSubmitting(true);

    try {
      const data = isLogin
        ? await api.loginUser(email, password)
        : await api.registerUser(name, email, password);

      setAuth(data.user, null);
      onSuccess?.();
      onClose?.();
    } catch (error: any) {
      setErr(error?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="relative bg-white/70 backdrop-blur-xl border border-white/80 shadow-xl shadow-blue-900/10 rounded-3xl p-8">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-950 transition-colors cursor-pointer"
            aria-label="Close auth dialog"
          >
            ✕
          </button>
        )}

        <h3 className="font-serif text-2xl font-bold text-slate-950">
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h3>
        <p className="text-sm text-slate-500 mt-1.5 mb-6">
          {isLogin
            ? 'Sign in to open your workspaces.'
            : 'Start tracking work with your team.'}
        </p>

        {err && (
          <p
            role="alert"
            className="text-sm font-medium bg-red-50 text-red-600 p-3 rounded-xl border border-red-200 mb-4 break-words"
          >
            {err}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {!isLogin && (
            <input
              type="text"
              required
              autoComplete="name"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          )}

          <input
            type="email"
            required
            autoComplete="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />

          <input
            type="password"
            required
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-slate-900 hover:bg-slate-950 text-white font-semibold text-sm py-3 rounded-full cursor-pointer transition-colors mt-3 shadow-lg shadow-slate-900/20 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting
              ? isLogin
                ? 'Signing in...'
                : 'Creating account...'
              : isLogin
              ? 'Sign in'
              : 'Create account'}
          </button>
        </form>

        {onSwitchMode && (
          <p className="text-center text-sm text-slate-500 mt-5 font-sans">
            {isLogin ? 'New to CollabBoard? ' : 'Already have an account? '}
            <button
              type="button"
              onClick={onSwitchMode}
              className="text-slate-950 font-semibold cursor-pointer hover:underline underline-offset-2"
            >
              {isLogin ? 'Create one' : 'Sign in'}
            </button>
          </p>
        )}
      </div>
    </div>
  );
};