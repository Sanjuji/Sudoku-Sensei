
import React from 'react';
import type { Hint } from '../types';

interface HintPanelProps {
  hint: Hint | null;
  isLoading: boolean;
}

const SkeletonLoader = () => (
    <div className="animate-pulse">
      <div className="h-6 bg-slate-700 rounded w-1/3 mb-4"></div>
      <div className="h-4 bg-slate-700 rounded w-full mb-2"></div>
      <div className="h-4 bg-slate-700 rounded w-5/6 mb-6"></div>
      <div className="h-4 bg-slate-700 rounded w-1/2 mb-4"></div>
      <div className="space-y-2">
        <div className="h-3 bg-slate-700 rounded"></div>
        <div className="h-3 bg-slate-700 rounded"></div>
        <div className="h-3 bg-slate-700 rounded"></div>
      </div>
    </div>
);

const DifficultyBadge: React.FC<{difficulty: string}> = ({difficulty}) => {
    const baseClasses = 'px-2 py-0.5 text-xs font-semibold rounded-full';
    let colorClasses = 'bg-gray-500 text-gray-100';
    if(difficulty.toLowerCase() === 'beginner') {
        colorClasses = 'bg-green-600 text-green-100';
    } else if (difficulty.toLowerCase() === 'intermediate') {
        colorClasses = 'bg-yellow-600 text-yellow-100';
    } else if (difficulty.toLowerCase() === 'advanced') {
        colorClasses = 'bg-red-600 text-red-100';
    }
    return <span className={`${baseClasses} ${colorClasses}`}>{difficulty}</span>
}

export const HintPanel: React.FC<HintPanelProps> = ({ hint, isLoading }) => {
  return (
    <div className="bg-slate-800/50 rounded-lg p-6 min-h-[400px] shadow-lg border border-slate-700">
      <h2 className="text-2xl font-bold mb-4 text-slate-200 border-b border-slate-700 pb-2">Strategy Guide</h2>
      {isLoading && <SkeletonLoader />}
      {!isLoading && !hint && (
        <div className="text-center text-slate-400 pt-16">
          <p>Stuck? Click the "Hint" button!</p>
          <p className="text-sm mt-2">Our AI will analyze the board and teach you the next logical move.</p>
        </div>
      )}
      {!isLoading && hint && (
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold text-cyan-400">{hint.strategyName}</h3>
                <DifficultyBadge difficulty={hint.difficulty} />
            </div>
            <p className="text-slate-300">{hint.explanation}</p>
            <p className="text-sm text-yellow-400 mt-2">
                Focus on cell (Row {hint.cell.row + 1}, Col {hint.cell.col + 1}) for the number {hint.value}.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-200 mb-2">How to find it:</h4>
            <ul className="list-disc list-inside space-y-2 text-slate-400">
              {hint.stepByStep.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
