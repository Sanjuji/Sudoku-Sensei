import React from 'react';
import type { CellData } from '../types';

interface CellProps {
  data: CellData;
  isSelected: boolean;
  isHighlighted: boolean;
  hasSameValue: boolean;
  onClick: () => void;
  className?: string;
}

const NotesGrid: React.FC<{ notes: Set<number> }> = ({ notes }) => {
  if (notes.size === 0) return null;
  return (
    <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 p-0.5">
      {Array.from({ length: 9 }, (_, i) => i + 1).map(num => (
        <div key={num} className="flex items-center justify-center text-xs text-slate-400">
          {notes.has(num) ? num : ''}
        </div>
      ))}
    </div>
  );
};

export const Cell: React.FC<CellProps> = ({ data, isSelected, isHighlighted, hasSameValue, onClick, className }) => {
  const getBackgroundColor = (): string => {
    if (isSelected) return 'bg-blue-800/60';
    if (data.isConflict) return 'bg-red-500/30';
    if (data.highlightType === 'effect') return 'bg-yellow-500/40';
    if (data.highlightType === 'cause') return 'bg-blue-500/40';
    if (isHighlighted || hasSameValue) return 'bg-slate-700/80';
    return 'bg-slate-800';
  };

  const getTextColor = (): string => {
    if (data.isError) return 'text-red-400';
    if (data.isGiven) return 'text-cyan-400';
     if (data.highlightType) return 'text-yellow-200';
    return 'text-slate-100';
  };

  return (
    <div
      onClick={onClick}
      className={`
        aspect-square flex items-center justify-center 
        border-b border-r border-slate-700
        transition-colors duration-150
        relative
        ${data.isGiven ? '' : 'cursor-pointer'}
        ${getBackgroundColor()}
        ${className || ''}
      `}
    >
      {data.value === 0 && data.notes.size > 0 ? (
        <NotesGrid notes={data.notes} />
      ) : (
        <span className={`${getTextColor()} transition-colors duration-150 text-2xl md:text-3xl font-semibold`}>
          {data.value !== 0 ? data.value : ''}
        </span>
      )}
      
      {data.highlightType === 'effect' && (
          <div className="absolute inset-0 border-2 border-yellow-400 rounded-sm animate-pulse"></div>
      )}
    </div>
  );
};