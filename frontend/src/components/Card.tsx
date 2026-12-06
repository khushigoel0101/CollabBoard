import React from 'react';
import { type ICard, type Priority } from '../types/index.js';
import { AlignLeft, CalendarDays } from 'lucide-react';

interface CardProps {
  card: ICard;
  listId: string;
  onOpen?: (card: ICard) => void;
}

const priorityStyles: Record<Priority, { label: string; dot: string; pill: string }> = {
  high: { label: 'High', dot: 'bg-red-500', pill: 'bg-red-50 text-red-700' },
  medium: { label: 'Medium', dot: 'bg-amber-500', pill: 'bg-amber-50 text-amber-700' },
  low: { label: 'Low', dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700' },
};

const todayString = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

// Parse as local time so the date doesn't shift by timezone
const formatDue = (dueDate: string) =>
  new Date(`${dueDate}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export const Card: React.FC<CardProps> = ({ card, listId, onOpen }) => {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ cardId: card._id, fromListId: listId }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const priority = card.priority ? priorityStyles[card.priority] : null;
  const overdue = !!card.dueDate && card.dueDate < todayString();
  const assigneeInitial = card.assignee?.trim().charAt(0).toUpperCase();

  return (
    <div
      data-cardid={card._id}
      draggable
      onDragStart={handleDragStart}
      onClick={() => onOpen?.(card)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onOpen?.(card);
      }}
      role="button"
      tabIndex={0}
      className="group bg-white/90 border border-white shadow-sm shadow-blue-900/5 hover:shadow-md hover:shadow-blue-900/10 hover:-translate-y-0.5 p-4 rounded-2xl transition-all cursor-grab active:cursor-grabbing active:scale-[0.98] select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30"
    >
      {/* PRIORITY */}
      {priority && (
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full mb-2 ${priority.pill}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${priority.dot}`} />
          {priority.label}
        </span>
      )}

      {/* CARD TITLE */}
      <p className="text-sm font-semibold text-slate-900 leading-snug">{card.title}</p>

      {/* DESCRIPTION INDICATOR */}
      {card.description && (
        <div className="flex items-center gap-1.5 mt-2 text-slate-500 text-xs">
          <AlignLeft size={12} className="shrink-0" />
          <span className="truncate">{card.description}</span>
        </div>
      )}

      {/* TAGS */}
      {card.tags && card.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {card.tags.map((tag, i) => (
            <span key={i} className="bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* FOOTER: due date + assignee */}
      {(card.dueDate || assigneeInitial) && (
        <div className="mt-3 flex items-center justify-between gap-2">
          {card.dueDate ? (
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                overdue ? 'text-red-600' : 'text-slate-500'
              }`}
              title={overdue ? 'Overdue' : 'Due date'}
            >
              <CalendarDays size={12} />
              {formatDue(card.dueDate)}
              {overdue && ' · Overdue'}
            </span>
          ) : (
            <span />
          )}

          {assigneeInitial && (
            <span
              title={card.assignee}
              className="h-6 w-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0"
            >
              {assigneeInitial}
            </span>
          )}
        </div>
      )}
    </div>
  );
};