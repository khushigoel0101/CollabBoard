import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutGrid, Radio, LogOut, Loader2 } from 'lucide-react';
import { useBoardStore } from '../store/useBoardStore';

export const Header: React.FC = () => {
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
    <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-3.5 flex justify-between items-center sticky top-0 z-50">

      {/* BRANDING LINK */}
      <Link
        to={user ? '/dashboard' : '/'}
        className="flex items-center gap-3 transition-opacity hover:opacity-90"
      >
        <div className="bg-slate-900 p-2 rounded-md text-white">
          <LayoutGrid size={16} />
        </div>

        <div>
          <h1 className="font-bold text-sm uppercase tracking-wider font-mono text-slate-950 leading-none">
            CollabBoard
          </h1>

          <span className="text-[10px] text-slate-400 font-sans block mt-1">
            Smart Team Workspace
          </span>
        </div>
      </Link>

      {/* STATUS AND AUTH ACTIONS */}
      <div className="flex items-center gap-3">

        {/* LIVE SYNC */}
        <div className="hidden sm:flex bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-md text-[11px] font-medium font-mono text-slate-700 items-center gap-2 shadow-2xs">
          <Radio
            size={12}
            className="text-slate-900 animate-pulse"
          />

          <span>LIVE_SYNC_ACTIVE</span>
        </div>

        {/* LOGOUT BUTTON */}
        {user && (
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 rounded-md text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loggingOut ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <LogOut size={14} />
            )}

            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>
        )}
      </div>

      {/* LOGOUT ERROR */}
      {error && (
        <div
          role="alert"
          className="absolute right-4 top-full mt-2 bg-red-50 border border-red-200 text-red-600 text-xs px-4 py-3 rounded-md shadow-sm"
        >
          {error}
        </div>
      )}

    </header>
  );
};