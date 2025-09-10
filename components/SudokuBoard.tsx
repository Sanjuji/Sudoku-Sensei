import React from 'react';
import type { CellData } from '../types';
import { Cell } from './Cell';

interface SudokuBoardProps {
  board: CellData[][];
  selectedCell: { row: number; col: number } | null;
  onCellSelect: (row: number, col: number) => void;
}

export const SudokuBoard: React.FC<SudokuBoardProps> = ({ board, selectedCell, onCellSelect }) => {
  if (!board || board.length === 0) {
    return <div className="aspect-square w-full max-w-lg bg-slate-800 rounded-lg animate-pulse"></div>;
  }
    
  const isHighlighted = (row: number, col: number): boolean => {
    if (!selectedCell) return false;
    const { row: selRow, col: selCol } = selectedCell;
    if (row === selRow || col === selCol) return true;
    if (Math.floor(row / 3) === Math.floor(selRow / 3) && Math.floor(col / 3) === Math.floor(selCol / 3)) {
      return true;
    }
    return false;
  };
    
  return (
    <div className="grid grid-cols-9 bg-slate-700 border-2 border-slate-600 rounded-lg overflow-hidden shadow-2xl aspect-square w-full max-w-lg">
      {board.map((row, rowIndex) =>
        row.map((cellData, colIndex) => (
          <Cell
            key={`${rowIndex}-${colIndex}`}
            data={cellData}
            isSelected={selectedCell?.row === rowIndex && selectedCell?.col === colIndex}
            isHighlighted={isHighlighted(rowIndex, colIndex)}
            hasSameValue={
              !!selectedCell &&
              board[selectedCell.row][selectedCell.col].value !== 0 &&
              board[selectedCell.row][selectedCell.col].value === cellData.value
            }
            onClick={() => onCellSelect(rowIndex, colIndex)}
            className={`
              ${colIndex % 3 === 2 && colIndex !== 8 ? 'border-r-2 border-r-slate-600' : ''}
              ${rowIndex % 3 === 2 && rowIndex !== 8 ? 'border-b-2 border-b-slate-600' : ''}
            `}
          />
        ))
      )}
    </div>
  );
};