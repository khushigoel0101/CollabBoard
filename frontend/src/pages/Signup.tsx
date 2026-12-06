import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthForm } from '../components/AuthForm';
import { AuthBackground } from '../components/AuthBackground'
import { useBoardStore } from '../store/useBoardStore';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useBoardStore();

  React.useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-10 overflow-hidden bg-slate-50">
      <AuthBackground />

      <Link
        to="/"
        className="absolute top-6 left-6 z-10 text-sm font-bold tracking-tight text-slate-950 hover:text-slate-700 transition-colors"
      >
        CollabBoard
      </Link>

      <div className="relative z-10">
        <AuthForm
          isLogin={false}
          onSuccess={() => navigate('/dashboard', { replace: true })}
          onSwitchMode={() => navigate('/login')}
        />
      </div>
    </div>
  );
};