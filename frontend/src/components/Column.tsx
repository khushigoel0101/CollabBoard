import React, { useState } from 'react';
import { type IList } from '../types/index.js';
import { Card } from './Card.js';
import { CardDetailModal } from './CardDetailModel.js';
import { useBoardStore } from '../store/useBoardStore.js';
import { Plus, Trash2, X } from 'lucide-react';

interface ColumnProps {
  list: IList;
  boardId: string;
  isDraggingCard: boolean;
}

/** Reads the dragged card out of a drop event, ignoring anything that isn't a card. */
const readDraggedCard = (e: React.DragEvent): { cardId: string; fromListId: string } | null => {
  const rawData = e.dataTransfer.getData('text/plain');
  if (!rawData) return null;

  try {
    const { cardId, fromListId } = JSON.parse(rawData);
    return cardId && fromListId ? { cardId, fromListId } : null;
  } catch {
    return null;
  }
};

export const Column: React.FC<ColumnProps> = ({ list, boardId, isDraggingCard }) => {
  const [cardTitle, setCardTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isTrashHovered, setIsTrashHovered] = useState(false);
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const openCard = list.cards.find((c) => c._id === openCardId) ?? null;

  const moveCardOptimistic = useBoardStore((state) => state.moveCardOptimistic);
  const addCard = useBoardStore((state) => state.addCard);
  const deleteList = useBoardStore((state) => state.deleteList);
  const dragDeleteCard = useBoardStore((state) => state.dragDeleteCard);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dragged = readDraggedCard(e);
    if (!dragged) return;

    const { cardId, fromListId } = dragged;
    if (fromListId !== list._id || list.cards.length > 0) {
      moveCardOptimistic(cardId, fromListId, list._id, list.cards.length);
    }
  };

  // Trash zone handlers
  const handleTrashDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsTrashHovered(true);
  };

  const handleTrashDragLeave = () => {
    setIsTrashHovered(false);
  };

  const handleTrashDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsTrashHovered(false);

    const dragged = readDraggedCard(e);
    if (!dragged) return;

    dragDeleteCard(boardId, dragged.cardId, dragged.fromListId);
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardTitle.trim()) return;
    await addCard(boardId, list._id, cardTitle.trim());
    setCardTitle('');
    setIsAdding(false);
  };

  const handleDeleteList = async () => {
    await deleteList(boardId, list._id);
    setIsConfirmingDelete(false);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="w-72 shrink-0 bg-white/60 backdrop-blur-xl border border-white/80 shadow-xl shadow-blue-900/10 rounded-3xl p-4 flex flex-col gap-3 max-h-[calc(100vh-18rem)]"
    >
      {/* COLUMN HEADER */}
      <div className="flex justify-between items-center px-1 pt-1">
        <h3 className="font-serif text-lg font-bold text-slate-950 truncate">
          {list.title}
        </h3>

        <div className="flex items-center gap-2 shrink-0">
          <span className="bg-white/80 text-slate-600 px-2.5 py-0.5 rounded-full text-xs font-semibold">
            {list.cards.length}
          </span>

          {/* DELETE LIST — confirm inline */}
          {isConfirmingDelete ? (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-full px-3 py-1">
              <span className="text-xs text-red-600 font-semibold">Delete?</span>
              <button
                onClick={handleDeleteList}
                className="text-xs font-bold text-red-600 hover:text-red-800 cursor-pointer transition-colors"
              >
                Yes
              </button>
              <button
                onClick={() => setIsConfirmingDelete(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer transition-colors"
              >
                No
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsConfirmingDelete(true)}
              title="Delete list"
              aria-label={`Delete list ${list.title}`}
              className="text-slate-400 hover:text-red-500 hover:bg-white/70 transition-colors cursor-pointer p-1.5 rounded-full"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* CARDS LIST SCROLLER */}
      <div className="flex flex-col gap-2.5 overflow-y-auto -mx-1 px-1 py-1 custom-scrollbar min-h-[10px]">
        {list.cards.map((card) => (
          <Card
            key={card._id}
            card={card}
            listId={list._id}
            onOpen={(c) => setOpenCardId(c._id)}
          />
        ))}
      </div>

      {/* TRASH DROP ZONE — only visible while dragging a card */}
      {isDraggingCard && (
        <div
          onDragOver={handleTrashDragOver}
          onDragLeave={handleTrashDragLeave}
          onDrop={handleTrashDrop}
          className={`flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed text-sm font-medium transition-all duration-150 select-none ${
            isTrashHovered
              ? 'bg-red-50 border-red-400 text-red-500'
              : 'border-slate-300 text-slate-500'
          }`}
        >
          <Trash2 size={14} className={isTrashHovered ? 'text-red-500' : 'text-slate-400'} />
          {isTrashHovered ? 'Release to delete' : 'Drop here to delete'}
        </div>
      )}

      {/* INLINE CARD CREATION FOOTER */}
      {isAdding ? (
        <form onSubmit={handleCreateCard} className="flex flex-col gap-2.5 mt-auto">
          <textarea
            autoFocus
            value={cardTitle}
            onChange={(e) => setCardTitle(e.target.value)}
            placeholder="What needs to be done?"
            className="w-full bg-white/90 border border-slate-200 text-slate-900 text-sm p-3 rounded-2xl focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all resize-none h-20 placeholder:text-slate-400"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-slate-600 hover:text-slate-950 font-semibold text-sm px-3 py-2 rounded-full transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-950 text-white font-semibold text-sm px-4 py-2 rounded-full cursor-pointer transition-colors"
            >
              Add card
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setIsAdding(true)}
          className="w-full flex items-center justify-center gap-1.5 text-slate-600 hover:text-slate-950 hover:bg-white/70 font-semibold text-sm py-2.5 rounded-full transition-colors cursor-pointer"
        >
          <Plus size={15} /> Add card
        </button>
      )}

      {openCard && (
        <CardDetailModal
          card={openCard}
          listId={list._id}
          listTitle={list.title}
          boardId={boardId}
          onClose={() => setOpenCardId(null)}
        />
      )}
    </div>
  );
};