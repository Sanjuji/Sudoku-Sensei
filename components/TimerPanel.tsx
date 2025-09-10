import React from 'react';
import type { Difficulty } from '../types';

interface TimerPanelProps {
  time: number;
  difficulty: Difficulty;
}

const formatTime = (timeInSeconds: number) => {
  const minutes = Math.floor(timeInSeconds / 60).toString().padStart(2, '0');
  const seconds = (timeInSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
};

export const TimerPanel: React.FC<TimerPanelProps> = ({ time, difficulty }) => {
  return (
    <div className="w-full max-w-lg flex justify-between items-center p-4 bg-slate-800/50 rounded-lg mb-4">
      <div>
        <span className="text-sm text-slate-400 uppercase tracking-wider">Difficulty</span>
        <p className="text-xl font-bold text-slate-100">{difficulty}</p>
      </div>
      <div>
        <span className="text-sm text-slate-400 uppercase tracking-wider">Time</span>
        <p className="text-xl font-bold text-slate-100">{formatTime(time)}</p>
      </div>
    </div>
  );
};
