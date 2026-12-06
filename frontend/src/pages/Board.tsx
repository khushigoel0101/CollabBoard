import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBoardStore } from '../store/useBoardStore';
import { Column } from '../components/Column';
import { Header } from '../components/Header';
import { AuthBackground } from '../components/AuthBackground';
import { Plus, ArrowLeft, Share2, Check, ShieldAlert, RefreshCw, Trash2, Bell } from 'lucide-react';

const glass =
  'bg-white/60 backdrop-blur-xl border border-white/80 shadow-xl shadow-blue-900/10';

const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
    <AuthBackground fixed />
    <div className="relative z-10 flex flex-col flex-1">
      <Header wide />
      {children}
    </div>
  </div>
);

const pillDark =
  'bg-slate-900 hover:bg-slate-950 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors shadow-lg shadow-slate-900/20';

export const Board: React.FC = () => {
  const { id: boardId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    board, fetchBoard, initStore, disconnectStore, addList,
    isLoading, error, actionError, user, dragDeleteCard, socket,
  } = useBoardStore();

  const [newListTitle, setNewListTitle] = useState('');
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const [isGlobalTrashHovered, setIsGlobalTrashHovered] = useState(false);
  const [boardNotice, setBoardNotice] = useState<string | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!boardId) return;
    initStore(boardId);
    fetchBoard(boardId);
    return () => disconnectStore();
  }, [boardId, initStore, fetchBoard, disconnectStore]);

  useEffect(() => {
    const onDragStart = (e: DragEvent) => {
      if ((e.target as HTMLElement)?.dataset?.cardid) setIsDraggingCard(true);
    };
    const onDragEnd = () => {
      setIsDraggingCard(false);
      setIsGlobalTrashHovered(false);
    };
    document.addEventListener('dragstart', onDragStart);
    document.addEventListener('dragend', onDragEnd);
    return () => {
      document.removeEventListener('dragstart', onDragStart);
      document.removeEventListener('dragend', onDragEnd);
    };
  }, []);

  // auto-dismiss the transient action error banner after 3s
  useEffect(() => {
    if (!actionError) return;
    const timer = setTimeout(() => {
      useBoardStore.setState({ actionError: null });
    }, 3000);
    return () => clearTimeout(timer);
  }, [actionError]);

  useEffect(() => {
    if (!('Notification' in window)) return;

    if (Notification.permission === 'default') {
      Notification.requestPermission().catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleBoardMutation = () => {
      setBoardNotice('Board updated by another user');

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('CollabBoard', {
          body: 'A board change was detected.',
        });
      }

      if (noticeTimer.current) clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setBoardNotice(null), 3000);
    };

    socket.on('board_mutated_remote', handleBoardMutation);

    return () => {
      socket.off('board_mutated_remote', handleBoardMutation);
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    };
  }, [socket]);

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListTitle.trim() || !board) return;
    await addList(board._id, newListTitle.trim());
    setNewListTitle('');
    setIsCreatingList(false);
  };

  const handleCopyInvite = () => {
    if (!board) return;
    navigator.clipboard.writeText(`${window.location.origin}/invite/${board._id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGlobalTrashDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsGlobalTrashHovered(true);
  };
  const handleGlobalTrashDragLeave = () => setIsGlobalTrashHovered(false);
  const handleGlobalTrashDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsGlobalTrashHovered(false);
    setIsDraggingCard(false);
    const rawData = e.dataTransfer.getData('text/plain');
    if (!rawData || !board) return;

    try {
      const { cardId, fromListId } = JSON.parse(rawData);
      dragDeleteCard(board._id, cardId, fromListId);
    } catch {
      // Ignore drops that aren't cards
    }
  };

  // ── STATE SCREENS ──────────────────────────────────────────────
  if (!user) return (
    <Shell>
      <div className="flex-1 flex items-center justify-center px-6">
        <div className={`${glass} rounded-3xl px-8 py-10 max-w-sm w-full text-center`}>
          <ShieldAlert size={28} className="text-slate-900 mx-auto mb-4" />
          <h2 className="font-serif text-2xl font-bold text-slate-950 mb-2">Sign in to continue</h2>
          <p className="text-sm text-slate-600 mb-7 leading-relaxed">
            You need to be signed in to view this board.
          </p>
          <button className={pillDark} onClick={() => navigate('/login')}>
            Go to sign in
          </button>
        </div>
      </div>
    </Shell>
  );

  if (isLoading) return (
    <Shell>
      <div
        role="status"
        className="flex-1 flex flex-col items-center justify-center gap-3 text-sm text-slate-600"
      >
        <RefreshCw size={20} className="animate-spin text-slate-900" />
        Loading your board...
      </div>
    </Shell>
  );

  if (error || !board) return (
    <Shell>
      <div className="flex-1 flex items-center justify-center px-6">
        <div className={`${glass} rounded-3xl px-8 py-10 max-w-sm w-full text-center`}>
          <h2 className="font-serif text-2xl font-bold text-slate-950 mb-2">
            Couldn't load this board
          </h2>
          <p className="text-sm text-slate-600 mb-7 break-words">
            {error || 'This board may have been deleted, or you may not have access to it.'}
          </p>
          <button className={pillDark} onClick={() => navigate('/dashboard')}>
            Back to dashboard
          </button>
        </div>
      </div>
    </Shell>
  );

  // ── MAIN VIEW ──────────────────────────────────────────────────
  // Progress: cards in the last column count as done
  const totalCards = board.lists.reduce((sum, l) => sum + l.cards.length, 0);
  const doneCards =
    board.lists.length > 1 ? board.lists[board.lists.length - 1].cards.length : 0;
  const percentDone = totalCards > 0 ? Math.round((doneCards / totalCards) * 100) : 0;
  const ringRadius = 16;
  const ringLength = 2 * Math.PI * ringRadius;

  return (
    <Shell>
      {/* SUB-HEADER */}
      <div className="px-4 mt-3">
        <div className={`${glass} max-w-[90rem] mx-auto rounded-3xl px-4 md:px-6 py-3 flex items-center gap-4`}>
          <button
            className="flex items-center gap-2 text-slate-600 hover:text-slate-950 hover:bg-white/70 text-sm font-medium px-3.5 py-2 rounded-full transition-colors shrink-0"
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft size={15} />
            Dashboard
          </button>

          <div className="w-px h-7 bg-slate-900/10 shrink-0" />

          <div className="flex-1 min-w-0">
            <h1 className="font-serif text-xl md:text-2xl font-bold leading-tight truncate text-slate-950">
              {board.title}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 hidden sm:block">
              Manage tasks and collaborate with your team
            </p>
          </div>

          {/* PROGRESS RING */}
          {totalCards > 0 && board.lists.length > 1 && (
            <div
              className="hidden md:flex items-center gap-3 shrink-0"
              title="Cards in the last column count as done"
            >
              <svg width="44" height="44" viewBox="0 0 44 44" role="img" aria-label={`${percentDone}% done`}>
                <circle cx="22" cy="22" r={ringRadius} fill="none" stroke="#cbd5e1" strokeWidth="5" opacity="0.6" />
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringLength}
                  strokeDashoffset={ringLength * (1 - percentDone / 100)}
                  transform="rotate(-90 22 22)"
                  style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                />
                <text x="22" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                  {percentDone}%
                </text>
              </svg>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-slate-950">
                  {doneCards} of {totalCards}
                </p>
                <p className="text-xs text-slate-500">cards done</p>
              </div>
            </div>
          )}

          <button
            className={`flex items-center gap-2 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors shrink-0 shadow-lg shadow-slate-900/20 ${
              copied ? 'bg-emerald-600' : 'bg-slate-900 hover:bg-slate-950'
            }`}
            onClick={handleCopyInvite}
          >
            {copied ? <Check size={14} /> : <Share2 size={14} />}
            {copied ? 'Link copied' : 'Share board'}
          </button>
        </div>
      </div>

      {/* ACTION ERROR BANNER (non-blocking, transient) */}
      {actionError && (
        <div
          role="alert"
          className="mx-auto mt-4 max-w-xl rounded-full bg-red-50 border border-red-200 text-red-600 text-sm font-medium text-center px-6 py-2.5"
        >
          {actionError}
        </div>
      )}

      {boardNotice && (
        <div
          role="status"
          className={`${glass} fixed right-4 top-24 z-50 max-w-sm rounded-2xl px-4 py-3`}
        >
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-blue-100 p-2 text-blue-600">
              <Bell size={14} />
            </div>
            <div className="text-sm font-medium text-slate-900">{boardNotice}</div>
          </div>
        </div>
      )}

      {/* KANBAN RUNWAY */}
      <div className="flex-1 overflow-x-auto pr-4 pl-[max(1rem,calc((100%-90rem)/2+1rem))] pt-8 pb-12 scrollbar-thin">
        <div className="flex gap-5 items-start min-w-max">
          {board.lists.map((list) => (
            <Column
              key={list._id}
              list={list}
              boardId={board._id}
              isDraggingCard={isDraggingCard}
            />
          ))}

          {/* NEW LIST */}
          <div className="w-72 shrink-0">
            {isCreatingList ? (
              <form
                onSubmit={handleCreateList}
                className={`${glass} rounded-3xl p-4 flex flex-col gap-3`}
              >
                <input
                  autoFocus
                  type="text"
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  placeholder="Column title"
                  className="w-full bg-white/80 border border-slate-200 text-slate-900 text-sm px-4 py-2.5 rounded-xl outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    className="text-slate-600 hover:text-slate-950 text-sm font-semibold px-3.5 py-2 rounded-full transition-colors"
                    onClick={() => setIsCreatingList(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-slate-950 text-white text-sm font-semibold px-4 py-2 rounded-full transition-colors"
                  >
                    Add column
                  </button>
                </div>
              </form>
            ) : (
              <button
                className="w-full h-36 rounded-3xl border-2 border-dashed border-slate-400/60 bg-white/30 backdrop-blur flex flex-col items-center justify-center gap-2.5 text-slate-600 hover:border-blue-500 hover:bg-white/60 hover:text-blue-600 transition-colors"
                onClick={() => setIsCreatingList(true)}
              >
                <Plus size={22} />
                <span className="text-sm font-medium">New column</span>
              </button>
            )}
          </div>
        </div>

        {/* FLOATING TRASH DROP ZONE */}
        {isDraggingCard && (
          <div
            className={`fixed bottom-8 right-8 z-50 flex flex-col items-center justify-center gap-1.5 w-24 h-24 rounded-3xl border-2 border-dashed backdrop-blur-xl shadow-xl shadow-blue-900/10 transition-all select-none ${
              isGlobalTrashHovered
                ? 'bg-red-50 border-red-400 scale-110'
                : 'bg-white/70 border-slate-400/60'
            }`}
            onDragOver={handleGlobalTrashDragOver}
            onDragLeave={handleGlobalTrashDragLeave}
            onDrop={handleGlobalTrashDrop}
          >
            <Trash2
              size={22}
              className={`transition-colors ${
                isGlobalTrashHovered ? 'text-red-500' : 'text-slate-500'
              }`}
            />
            <span
              className={`text-xs font-semibold transition-colors ${
                isGlobalTrashHovered ? 'text-red-500' : 'text-slate-500'
              }`}
            >
              {isGlobalTrashHovered ? 'Release to delete' : 'Delete'}
            </span>
          </div>
        )}
      </div>
    </Shell>
  );
};