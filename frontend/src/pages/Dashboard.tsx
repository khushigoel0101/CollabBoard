import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBoardStore } from '../store/useBoardStore';
import * as api from '../api/index';
import { CreateBoardModal } from '../components/CreateBoardModal';
import { JoinBoardModal } from '../components/JoinBoardModal'
import { Header } from '../components/Header';
import { AuthBackground } from '../components/AuthBackground';

import {
  FolderGit2,
  Calendar,
  ChevronRight,
  RefreshCw,
  User
} from 'lucide-react';

interface BoardSummary {
  _id: string;
  title: string;
  createdAt: string;
}

const glass =
  'bg-white/60 backdrop-blur-xl border border-white/80 shadow-xl shadow-blue-900/10';

const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-900">
    <AuthBackground fixed />
    <div className="relative z-10 flex flex-col flex-1">
      <Header />
      {children}
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  const user = useBoardStore(state => state.user);
  const logout = useBoardStore(state => state.logout);

  const [boards, setBoards] = useState<BoardSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // ─── ROUTE GUARD ───────────────────────────────────

  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
    }
  }, [user, navigate]);

  // ─── DATA FETCHING ─────────────────────────────────

  useEffect(() => {
    let cancelled = false;

    const fetchAllBoards = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Automatic token refresh is handled inside api/index.ts.
        const data = await api.fetchBoards();

        if (!cancelled) {
          setBoards(data);
        }
      } catch (err) {
        console.error('Error loading dashboard boards:', err);

        if (!cancelled) {
          setError('Failed to load your boards. Please try again.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchAllBoards();

    return () => {
      cancelled = true;
    };
  }, [user, retryCount]);

  // ─── LOGOUT ────────────────────────────────────────

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError(null);

    try {
      // Wait for backend session revocation and cookie cleanup.
      await logout();

      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Logout failed:', err);

      setLogoutError('Unable to log out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  // ─── LOADING STATE ─────────────────────────────────

  if (loading || !user) {
    return (
      <Shell>
        <div
          role="status"
          className="flex-1 flex flex-col items-center justify-center gap-3 text-sm text-slate-600"
        >
          <RefreshCw size={20} className="animate-spin text-slate-900" />
          Loading your workspaces...
        </div>
      </Shell>
    );
  }

  // ─── ERROR STATE ───────────────────────────────────

  if (error) {
    return (
      <Shell>
        <div className="flex-1 flex items-center justify-center px-6">
          <div className={`${glass} rounded-3xl p-10 text-center max-w-md w-full`}>
            <h2 className="font-serif text-2xl font-bold text-slate-950">
              Couldn't load your boards
            </h2>
            <p className="text-slate-600 mt-2">{error}</p>

            {logoutError && (
              <p role="alert" className="text-sm text-red-600 mt-3">
                {logoutError}
              </p>
            )}

            <div className="flex justify-center gap-3 mt-7">
              <button
                onClick={() => setRetryCount(count => count + 1)}
                disabled={loggingOut}
                className="px-5 py-2.5 text-sm font-semibold bg-slate-900 hover:bg-slate-950 text-white rounded-full transition disabled:opacity-50"
              >
                Try again
              </button>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="px-5 py-2.5 text-sm font-semibold border border-slate-900/20 bg-white/60 hover:bg-white/90 rounded-full transition disabled:opacity-50"
              >
                {loggingOut ? 'Logging out...' : 'Log out'}
              </button>
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  // ─── DASHBOARD ─────────────────────────────────────

  const latestBoard = boards.reduce<BoardSummary | null>(
    (latest, b) =>
      !latest || new Date(b.createdAt) > new Date(latest.createdAt) ? b : latest,
    null
  );

  return (
    <Shell>
      <main className="max-w-6xl w-full mx-auto px-6 py-12">

        {/* HEADING */}

        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight text-slate-950">
              Your workspaces
            </h1>

            <p className="text-slate-600 mt-3 max-w-xl">
              Open a board to work with your team, or create a new one.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <CreateBoardModal onSuccess={(newId) => navigate(`/board/${newId}`)} />

            <JoinBoardModal />
          </div>
        </div>

        {/* STATS */}

        <div className="grid md:grid-cols-3 gap-5 mb-12">
          <div className={`${glass} rounded-3xl p-6`}>
            <FolderGit2 className="text-blue-600" size={22} />
            <p className="text-3xl font-bold mt-4 text-slate-950">{boards.length}</p>
            <p className="text-sm text-slate-600 mt-1">
              {boards.length === 1 ? 'Board' : 'Boards'}
            </p>
          </div>

          <div className={`${glass} rounded-3xl p-6`}>
            <Calendar className="text-indigo-600" size={22} />
            <p className="text-xl font-bold mt-5 text-slate-950 truncate">
              {latestBoard
                ? new Date(latestBoard.createdAt).toLocaleDateString()
                : 'None yet'}
            </p>
            <p className="text-sm text-slate-600 mt-1">Last board created</p>
          </div>

          <div className={`${glass} rounded-3xl p-6`}>
            <User className="text-sky-600" size={22} />
            <p className="text-xl font-bold mt-5 text-slate-950 truncate">{user.name}</p>
            <p className="text-sm text-slate-600 mt-1">Signed in</p>
          </div>
        </div>

        {/* BOARDS */}

        <h2 className="font-serif text-2xl font-bold text-slate-950 mb-5">Boards</h2>

        {boards.length === 0 ? (
          <div className={`${glass} rounded-3xl p-14 text-center`}>
            <FolderGit2 size={44} className="mx-auto text-slate-400" />

            <h3 className="font-serif text-2xl font-bold mt-5 text-slate-950">
              No boards yet
            </h3>

            <p className="text-slate-600 mt-2">
              Create your first board and start collaborating.
            </p>

            <div className="mt-7 flex justify-center">
              <CreateBoardModal onSuccess={(newId) => navigate(`/board/${newId}`)} />
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {boards.map((board) => (
              <button
                key={board._id}
                onClick={() => navigate(`/board/${board._id}`)}
                className={`${glass} group text-left rounded-3xl p-6 cursor-pointer hover:-translate-y-1 hover:bg-white/80 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30`}
              >
                <div className="flex justify-between items-start">
                  <FolderGit2 className="text-slate-400 group-hover:text-blue-600 transition" />
                  <ChevronRight className="text-slate-400 group-hover:text-slate-900 transition" />
                </div>

                <h3 className="font-semibold text-lg mt-5 text-slate-950 truncate">
                  {board.title}
                </h3>

                <div className="mt-5 pt-4 border-t border-slate-900/10 flex items-center gap-2 text-sm text-slate-600">
                  <Calendar size={14} />
                  {new Date(board.createdAt).toLocaleDateString()}
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </Shell>
  );
};