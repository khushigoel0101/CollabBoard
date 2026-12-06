import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBoardStore } from '../store/useBoardStore';
import { AuthModal } from './AuthModal';
import { Header } from './Header';
import { AuthBackground } from './AuthBackground';
import * as api from '../api/index';
import { UserPlus, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

type Status = 'joining' | 'needs-auth' | 'joined' | 'error';

const glass =
  'bg-white/60 backdrop-blur-xl border border-white/80 shadow-xl shadow-blue-900/10';

export const InviteHandler: React.FC = () => {
  const { id: boardId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useBoardStore(state => state.user);

  const [showAuth, setShowAuth] = useState(false);
  const [status, setStatus] = useState<Status>('joining');
  const [errorMessage, setErrorMessage] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!user) {
      setStatus('needs-auth');
      setShowAuth(true);
      return;
    }

    let cancelled = false;
    let redirectTimer: ReturnType<typeof setTimeout> | undefined;

    const claimInvitation = async () => {
      setStatus('joining');
      setErrorMessage('');

      try {
        await api.joinBoard(undefined, boardId!);
        if (cancelled) return;

        setStatus('joined');
        redirectTimer = setTimeout(() => navigate(`/board/${boardId}`), 1200);
      } catch (err: any) {
        if (cancelled) return;

        setErrorMessage(err?.message || 'Something went wrong while joining.');
        setStatus('error');
      }
    };

    claimInvitation();

    return () => {
      cancelled = true;
      if (redirectTimer) clearTimeout(redirectTimer);
    };
  }, [user, boardId, navigate, attempt]);

  const content = {
    joining: {
      icon: <Loader2 size={22} className="animate-spin" />,
      title: 'Joining board',
      text: 'Hang on while we add you to the board.',
    },
    'needs-auth': {
      icon: <UserPlus size={22} />,
      title: "You've been invited to a board",
      text: 'Sign in or create an account to join.',
    },
    joined: {
      icon: <CheckCircle2 size={22} />,
      title: "You're in",
      text: 'Opening the board...',
    },
    error: {
      icon: <AlertCircle size={22} />,
      title: "Couldn't join this board",
      text: errorMessage,
    },
  }[status];

  return (
    <div className="relative min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
      <AuthBackground fixed />

      <div className="relative z-10 flex flex-col flex-1">
        <Header />

        <main className="flex-1 flex items-center justify-center px-6 py-12">
          <div
            role="status"
            className={`${glass} rounded-3xl px-8 py-10 max-w-sm w-full text-center`}
          >
            <div
              className={`mx-auto mb-5 h-14 w-14 rounded-full flex items-center justify-center text-white shadow-lg shadow-slate-900/20 ${
                status === 'error' ? 'bg-red-600' : 'bg-slate-900'
              }`}
            >
              {content.icon}
            </div>

            <h2 className="font-serif text-2xl font-bold text-slate-950">{content.title}</h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed break-words">
              {content.text}
            </p>

            {status === 'needs-auth' && (
              <button
                onClick={() => setShowAuth(true)}
                className="mt-7 bg-slate-900 hover:bg-slate-950 text-white font-semibold text-sm px-6 py-3 rounded-full transition-colors shadow-lg shadow-slate-900/20"
              >
                Sign in to join
              </button>
            )}

            {status === 'error' && (
              <div className="mt-7 flex justify-center gap-3">
                <button
                  onClick={() => setAttempt((n) => n + 1)}
                  className="bg-slate-900 hover:bg-slate-950 text-white font-semibold text-sm px-5 py-2.5 rounded-full transition-colors shadow-lg shadow-slate-900/20"
                >
                  Try again
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="px-5 py-2.5 text-sm font-semibold border border-slate-900/20 bg-white/60 hover:bg-white/90 rounded-full transition"
                >
                  Dashboard
                </button>
              </div>
            )}
          </div>
        </main>
      </div>

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
    </div>
  );
};