import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutGrid, LogOut, Loader2 } from 'lucide-react';
import { useBoardStore } from '../store/useBoardStore';

export const Header: React.FC<{ wide?: boolean }> = ({ wide = false }) => {
  const navigate = useNavigate();

  const user = useBoardStore(state => state.user);
  const logout = useBoardStore(state => state.logout);

  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setError(null);

    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Logout failed:', err);
      setError('Logout failed. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <div className={`${wide ? 'max-w-[90rem]' : 'max-w-6xl'} mx-auto flex items-center justify-between rounded-full border border-white/70 bg-white/60 backdrop-blur-xl shadow-sm shadow-blue-900/5 pl-3 pr-2 py-2`}>

        {/* BRANDING LINK */}
        <Link
          to={user ? '/dashboard' : '/'}
          className="flex items-center gap-3 transition-opacity hover:opacity-90"
        >
          <div className="bg-slate-900 p-2 rounded-full text-white">
            <LayoutGrid size={16} />
          </div>

          <div className="leading-none">
            <span className="block text-base font-bold tracking-tight text-slate-950">
              CollabBoard
            </span>
            <span className="block text-[11px] text-slate-500 mt-0.5">
              Smart team workspace
            </span>
          </div>
        </Link>

        {/* STATUS AND AUTH ACTIONS */}
        <div className="flex items-center gap-2">

          {/* LOGOUT BUTTON */}
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-950 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loggingOut ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <LogOut size={14} />
              )}

              {loggingOut ? 'Logging out...' : 'Log out'}
            </button>
          )}
        </div>
      </div>

      {/* LOGOUT ERROR */}
      {error && (
        <div
          role="alert"
          className="absolute right-4 top-full mt-2 bg-red-50 border border-red-200 text-red-600 text-xs px-4 py-3 rounded-2xl shadow-sm"
        >
          {error}
        </div>
      )}
    </header>
  );
};