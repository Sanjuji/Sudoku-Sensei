import React from 'react';
import { LightbulbIcon } from './icons/LightbulbIcon';
import type { Difficulty } from '../types';
import { UndoIcon } from './icons/UndoIcon';
import { RedoIcon } from './icons/RedoIcon';

interface ControlsProps {
  onNumberInput: (num: number) => void;
  onErase: () => void;
  onGetHint: () => void;
  onNewGame: () => void;
  onSaveGame: () => void;
  onLoadGame: () => void;
  onCheckSolution: () => void;
  hasSavedGame: boolean;
  isHintLoading: boolean;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  isNotesMode: boolean;
  onToggleNotesMode: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const ControlButton: React.FC<{onClick: () => void, children: React.ReactNode, className?: string}> = ({onClick, children, className}) => (
    <button onClick={onClick} className={`flex-1 p-3 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors text-slate-200 text-2xl font-bold ${className}`}>
        {children}
    </button>
);

const ActionButton: React.FC<{onClick: () => void, children: React.ReactNode, disabled?: boolean, className?: string}> = ({onClick, children, disabled, className}) => (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`py-3 px-4 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold rounded-lg transition-colors flex items-center justify-center gap-2 disabled:bg-slate-600/50 disabled:cursor-not-allowed disabled:text-slate-400 ${className}`}
    >
        {children}
    </button>
);

const PencilIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
  </svg>
);


export const Controls: React.FC<ControlsProps> = ({ 
    onNumberInput, onErase, onGetHint, onNewGame, isHintLoading, difficulty, onDifficultyChange, isNotesMode, onToggleNotesMode, onSaveGame, onLoadGame, hasSavedGame, onCheckSolution, onUndo, onRedo, canUndo, canRedo
}) => {
  return (
    <div className="w-full max-w-lg mt-6 p-4 bg-slate-800/50 rounded-lg">
      <div className="grid grid-cols-5 gap-2">
        {Array.from({ length: 9 }, (_, i) => i + 1).map((num) => (
          <ControlButton key={num} onClick={() => onNumberInput(num)}>{num}</ControlButton>
        ))}
        <button onClick={onToggleNotesMode} className={`col-span-2 flex items-center justify-center gap-2 p-3 rounded-md transition-colors font-semibold ${
            isNotesMode ? 'bg-cyan-500 text-slate-900' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
        }`}>
            <PencilIcon className="w-5 h-5" />
            <span>Notes</span>
        </button>
        <button onClick={onErase} className="col-span-3 p-3 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors text-slate-300 font-semibold">
          Erase
        </button>
      </div>

      <div className="flex justify-center gap-2 my-4">
        {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((d) => (
          <button
            key={d}
            onClick={() => onDifficultyChange(d)}
            className={`flex-1 sm:flex-none sm:px-6 py-2 rounded-md font-semibold transition-colors text-sm uppercase tracking-wider ${
              difficulty === d 
                ? 'bg-cyan-500 text-slate-900 shadow-lg' 
                : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
         <ActionButton onClick={onUndo} disabled={!canUndo}><UndoIcon className="w-5 h-5"/> Undo</ActionButton>
         <ActionButton onClick={onRedo} disabled={!canRedo}><RedoIcon className="w-5 h-5"/> Redo</ActionButton>
         <ActionButton onClick={onSaveGame}>Save Game</ActionButton>
         <ActionButton onClick={onLoadGame} disabled={!hasSavedGame}>Load Game</ActionButton>
         <ActionButton onClick={onNewGame}>New Game</ActionButton>
         <ActionButton onClick={onCheckSolution}>Check Solution</ActionButton>
        <ActionButton
          onClick={onGetHint}
          disabled={isHintLoading}
          className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800/50 col-span-2"
        >
          {isHintLoading ? (
             <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
             <LightbulbIcon className="w-6 h-6" />
          )}
          <span>Hint</span>
        </ActionButton>
      </div>
    </div>
  );
};