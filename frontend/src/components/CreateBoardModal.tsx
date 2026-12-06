import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useBoardStore } from '../store/useBoardStore';
import { Plus, X } from 'lucide-react';

interface CreateBoardModalProps {
  onSuccess: (newId: string) => void;
}

export const CreateBoardModal: React.FC<CreateBoardModalProps> = ({ onSuccess }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const createNewBoard = useBoardStore((state) => state.createNewBoard);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const newBoardId = await createNewBoard(title.trim());

      if (newBoardId) {
        setTitle('');
        setIsOpen(false);
        onSuccess(newBoardId); // Redirects the user to the new board route
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* TRIGGER BUTTON */}
      <button
        onClick={() => setIsOpen(true)}
        className="bg-slate-900 hover:bg-slate-950 text-white font-semibold text-sm px-5 py-2.5 rounded-full transition-colors inline-flex items-center gap-2 cursor-pointer shadow-lg shadow-slate-900/20"
      >
        <Plus size={16} /> New board
      </button>

      {isOpen && createPortal(
        <div
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-board-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-white/80 backdrop-blur-xl border border-white/80 shadow-2xl shadow-blue-900/20 rounded-3xl p-8 text-slate-900 text-left"
          >
            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-950 transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            {/* HEADER TEXT */}
            <h3
              id="create-board-title"
              className="font-serif text-2xl font-bold text-slate-950"
            >
              Create a new board
            </h3>
            <p className="text-sm text-slate-600 mt-1.5 mb-6">
              Your board starts with three lists: To Do, In Progress, and Done. You can change them any time.
            </p>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="board-title"
                  className="block text-sm font-medium text-slate-700"
                >
                  Board name
                </label>
                <input
                  id="board-title"
                  autoFocus
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Development sprint"
                  className="w-full bg-white/80 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-sm px-4 py-3 rounded-xl focus:outline-none transition-all placeholder:text-slate-400"
                />
              </div>

              <div className="flex gap-2 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-slate-600 hover:text-slate-950 font-semibold text-sm px-4 py-2.5 rounded-full transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-slate-900 hover:bg-slate-950 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm px-5 py-2.5 rounded-full transition-colors cursor-pointer shadow-lg shadow-slate-900/20"
                >
                  {isSubmitting ? 'Creating...' : 'Create board'}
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