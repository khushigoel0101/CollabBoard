import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Trash2 } from 'lucide-react';
import { useBoardStore } from '../store/useBoardStore.js';
import { type ICard, type Priority } from '../types/index.js';

interface CardDetailModalProps {
  card: ICard;
  listId: string;
  listTitle: string;
  boardId: string;
  onClose: () => void;
}

const inputClass =
  'w-full bg-white/80 border border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-sm px-4 py-3 rounded-xl focus:outline-none transition-all placeholder:text-slate-400';

const priorities: { value: Priority | ''; label: string }[] = [
  { value: '', label: 'None' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  card,
  listId,
  listTitle,
  boardId,
  onClose,
}) => {
  const updateCard = useBoardStore((state) => state.updateCard);
  const deleteCard = useBoardStore((state) => state.deleteCard);

  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description ?? '');
  const [priority, setPriority] = useState<Priority | ''>(card.priority ?? '');
  const [dueDate, setDueDate] = useState(card.dueDate ?? '');
  const [assignee, setAssignee] = useState(card.assignee ?? '');
  const [tags, setTags] = useState<string[]>(card.tags ?? []);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const addTag = () => {
    const value = tagInput.trim();
    if (value && !tags.includes(value)) setTags([...tags, value]);
    setTagInput('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;

    // Include a pending tag the user typed but didn't press Enter on
    const pending = tagInput.trim();
    const finalTags = pending && !tags.includes(pending) ? [...tags, pending] : tags;

    setSaving(true);
    const ok = await updateCard(boardId, listId, card._id, {
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate,
      assignee: assignee.trim(),
      tags: finalTags,
    });
    setSaving(false);

    if (ok) onClose();
  };

  const handleDelete = async () => {
    onClose();
    await deleteCard(boardId, listId, card._id);
  };

  return createPortal(
    <div
      className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-title-input"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-white/80 backdrop-blur-xl border border-white/80 shadow-2xl shadow-blue-900/20 rounded-3xl p-8 text-slate-900 text-left my-auto"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-950 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <p className="text-sm text-slate-500 mb-1">
          In <span className="font-semibold text-slate-700">{listTitle}</span>
        </p>

        <form onSubmit={handleSave} className="space-y-5">
          <input
            id="card-title-input"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-transparent font-serif text-2xl font-bold text-slate-950 focus:outline-none border-b-2 border-transparent focus:border-blue-500 transition-colors pr-8"
          />

          <div className="space-y-2">
            <label htmlFor="card-desc" className="block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="card-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more detail..."
              className={`${inputClass} resize-none h-28`}
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">Priority</span>
            <div className="flex gap-2 flex-wrap">
              {priorities.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  aria-pressed={priority === p.value}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                    priority === p.value
                      ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20'
                      : 'bg-white/80 text-slate-700 hover:bg-white border border-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="card-due" className="block text-sm font-medium text-slate-700">
                Due date
              </label>
              <input
                id="card-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="card-assignee" className="block text-sm font-medium text-slate-700">
                Assigned to
              </label>
              <input
                id="card-assignee"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="Name"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="card-tags" className="block text-sm font-medium text-slate-700">
              Tags
            </label>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-medium pl-2.5 pr-1.5 py-1 rounded-full"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => setTags(tags.filter((t) => t !== tag))}
                      aria-label={`Remove tag ${tag}`}
                      className="hover:text-blue-950 cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <input
              id="card-tags"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="Type a tag and press Enter"
              className={inputClass}
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            {confirmingDelete ? (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-full px-4 py-2">
                <span className="text-sm text-red-600 font-semibold">Delete this card?</span>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="text-sm font-bold text-red-600 hover:text-red-800 cursor-pointer"
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="text-sm font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-red-600 px-3 py-2 rounded-full transition-colors cursor-pointer"
              >
                <Trash2 size={15} /> Delete
              </button>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="text-slate-600 hover:text-slate-950 font-semibold text-sm px-4 py-2.5 rounded-full transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-slate-900 hover:bg-slate-950 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm px-5 py-2.5 rounded-full transition-colors cursor-pointer shadow-lg shadow-slate-900/20"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};