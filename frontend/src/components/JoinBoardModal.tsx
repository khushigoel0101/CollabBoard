import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Link2, X } from 'lucide-react';

/** Pulls the board id out of a pasted invite link (or a bare id). */
const extractBoardId = (raw: string): string | null => {
  const value = raw.trim();
  if (!value) return null;

  const fromPath = value.match(/\/invite\/([^/?#\s]+)/);
  if (fromPath) return fromPath[1];

  // A bare 24-character id
  if (/^[a-f0-9]{24}$/i.test(value)) return value;

  return null;
};

export const JoinBoardModal: React.FC = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [link, setLink] = useState('');
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setIsOpen(false);
    setLink('');
    setError(null);
  };

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const boardId = extractBoardId(link);
    if (!boardId) {
      setError("That doesn't look like a board invite link. Paste the link you were sent.");
      return;
    }

    close();
    navigate(`/invite/${boardId}`);
  };

  return (
    <>
      {/* TRIGGER BUTTON */}
      <button
        onClick={() => setIsOpen(true)}
        className="px-5 py-2.5 text-sm font-semibold border border-slate-900/20 bg-white/60 hover:bg-white/90 backdrop-blur rounded-full transition inline-flex items-center gap-2 cursor-pointer"
      >
        <Link2 size={16} /> Join board
      </button>

      {isOpen &&
        createPortal(
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
            onClick={close}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="join-board-title"
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-white/80 backdrop-blur-xl border border-white/80 shadow-2xl shadow-blue-900/20 rounded-3xl p-8 text-slate-900 text-left"
            >
              <button
                type="button"
                onClick={close}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-950 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>

              <h3 id="join-board-title" className="font-serif text-2xl font-bold text-slate-950">
                Join a board
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 mb-6">
                Paste the invite link a teammate shared with you.
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="invite-link" className="block text-sm font-medium text-slate-700">
                    Invite link
                  </label>
                  <input
                    id="invite-link"
                    autoFocus
                    type="text"
                    required
                    value={link}
                    onChange={(e) => {
                      setLink(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="https://yoursite.com/invite/..."
                    className="w-full bg-white/80 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-sm px-4 py-3 rounded-xl focus:outline-none transition-all placeholder:text-slate-400"
                  />
                  {error && (
                    <p role="alert" className="text-sm text-red-600">
                      {error}
                    </p>
                  )}
                </div>

                <div className="flex gap-2 justify-end pt-1">
                  <button
                    type="button"
                    onClick={close}
                    className="text-slate-600 hover:text-slate-950 font-semibold text-sm px-4 py-2.5 rounded-full transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-slate-950 text-white font-semibold text-sm px-5 py-2.5 rounded-full transition-colors cursor-pointer shadow-lg shadow-slate-900/20"
                  >
                    Join board
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};