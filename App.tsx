import React, { useState, useEffect, useCallback } from 'react';
import { SudokuBoard } from './components/SudokuBoard';
import { Controls } from './components/Controls';
import { HintPanel } from './components/HintPanel';
import { TimerPanel } from './components/TimerPanel';
import type { CellData, Difficulty, Hint, Puzzle, RelatedCell } from './types';
import { generatePuzzle, isBoardCompleteAndCorrect, validateBoard } from './utils/sudoku';
import { getSudokuHint } from './services/geminiService';

const App: React.FC = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [board, setBoard] = useState<CellData[][]>([]);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [isNotesMode, setIsNotesMode] = useState(false);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [hint, setHint] = useState<Hint | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [time, setTime] = useState(0);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [history, setHistory] = useState<CellData[][][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Function to update board state and manage history for undo/redo
  const updateBoardState = (newBoard: CellData[][]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newBoard);
    
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setBoard(newBoard);
  };


  // Initialize new game
  const startNewGame = useCallback((diff: Difficulty) => {
    const newPuzzle = generatePuzzle(diff);
    setPuzzle(newPuzzle);
    const initialBoard = newPuzzle.problem.map((row) =>
      row.map((value) => ({
        value,
        isGiven: value !== 0,
        isError: false,
        isConflict: false,
        notes: new Set<number>(),
        highlightType: null,
      }))
    );
    setBoard(initialBoard);
    setHistory([initialBoard]);
    setHistoryIndex(0);
    setSelectedCell(null);
    setHint(null);
    setIsComplete(false);
    setTime(0);
    localStorage.removeItem('sudoku-save');
    setHasSavedGame(false);
  }, []);

  useEffect(() => {
    const savedState = localStorage.getItem('sudoku-save');
    if (savedState) {
        setHasSavedGame(true);
    }
    // Load game on initial load if present, otherwise start new game
    if (savedState) {
        handleLoadGame();
    } else {
        startNewGame(difficulty);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startNewGame]);

  // Timer
  useEffect(() => {
    let timerId: NodeJS.Timeout;
    if (!isComplete) {
      timerId = setInterval(() => {
        setTime((prevTime) => prevTime + 1);
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [isComplete]);

  // Check for completion
  useEffect(() => {
    if (puzzle && board.length > 0) {
      if (isBoardCompleteAndCorrect(board, puzzle.solution)) {
        setIsComplete(true);
        setBoard(prevBoard => prevBoard.map(row => row.map(cell => ({ ...cell, highlightType: null, isConflict: false }))));
        setSelectedCell(null);
      }
    }
  }, [board, puzzle]);

  const handleCellSelect = (row: number, col: number) => {
    setSelectedCell({ row, col });

    const newBoard = board.map(r => r.map(c => ({
        ...c,
        isConflict: false,
        notes: new Set(c.notes)
    })));

    if (hint) {
      setHint(null);
      newBoard.forEach(r => r.forEach(c => c.highlightType = null));
    }
    
    const selected = newBoard[row][col];
    if (selected.isError && selected.value !== 0) {
        const value = selected.value;
        // Check row
        for (let c = 0; c < 9; c++) {
            if (c !== col && newBoard[row][c].value === value) newBoard[row][c].isConflict = true;
        }
        // Check col
        for (let r = 0; r < 9; r++) {
            if (r !== row && newBoard[r][col].value === value) newBoard[r][col].isConflict = true;
        }
        // Check box
        const boxStartRow = Math.floor(row / 3) * 3;
        const boxStartCol = Math.floor(col / 3) * 3;
        for (let r = boxStartRow; r < boxStartRow + 3; r++) {
            for (let c = boxStartCol; c < boxStartCol + 3; c++) {
                if ((r !== row || c !== col) && newBoard[r][c].value === value) newBoard[r][c].isConflict = true;
            }
        }
    }

    setBoard(newBoard);
  };

  const handleNumberInput = (num: number) => {
    if (!selectedCell || isComplete) return;

    const { row, col } = selectedCell;
    const newBoard = board.map(r => r.map(c => ({...c, notes: new Set(c.notes)})));
    const cell = newBoard[row][col];
    
    if (cell.isGiven) return;

    if (isNotesMode) {
      if (cell.notes.has(num)) {
        cell.notes.delete(num);
      } else {
        cell.notes.add(num);
      }
      cell.value = 0;
    } else {
      cell.value = num === cell.value ? 0 : num;
      cell.notes = new Set();
    }
    
    updateBoardState(validateBoard(newBoard));
  };
  
  const handleErase = () => {
    if (!selectedCell || isComplete) return;
    const { row, col } = selectedCell;
    
    const newBoard = board.map(r => r.map(c => ({...c, notes: new Set(c.notes)})));
    if (!newBoard[row][col].isGiven) {
      newBoard[row][col].value = 0;
      newBoard[row][col].notes = new Set();
    }
    updateBoardState(validateBoard(newBoard));
  };

  const handleGetHint = async () => {
    if (isComplete) return;
    setIsHintLoading(true);

    // Clear highlights before getting a new hint
    setBoard(prev => prev.map(r => r.map(c => ({ ...c, highlightType: null, isConflict: false }))));

    try {
      const hintData = await getSudokuHint(board);
      if (hintData) {
        setHint(hintData);
        setBoard(prevBoard => {
          const newBoard = prevBoard.map(r => r.map(c => ({...c, highlightType: null, isConflict: false, notes: new Set(c.notes)})));
          hintData.relatedCells.forEach((rc: RelatedCell) => {
            if (newBoard[rc.row] && newBoard[rc.row][rc.col]) {
              newBoard[rc.row][rc.col].highlightType = rc.type;
            }
          });
          return newBoard;
        });
        setSelectedCell({row: hintData.cell.row, col: hintData.cell.col});
      }
    } catch (error) {
      console.error("Failed to get hint:", error);
    } finally {
      setIsHintLoading(false);
    }
  };

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty);
    startNewGame(newDifficulty);
  };
  
  const handleToggleNotesMode = () => setIsNotesMode(!isNotesMode);

  const handleSaveGame = () => {
    const gameState = {
        board: board.map(row => row.map(cell => ({...cell, notes: Array.from(cell.notes)}))),
        puzzle, 
        time, 
        difficulty,
        selectedCell,
    };
    localStorage.setItem('sudoku-save', JSON.stringify(gameState));
    setHasSavedGame(true);
  };

  const handleLoadGame = () => {
    const savedState = localStorage.getItem('sudoku-save');
    if(savedState) {
        const gameState = JSON.parse(savedState);
        const loadedBoard = gameState.board.map((row: any[]) => row.map((cell: any) => ({...cell, notes: new Set(cell.notes)})))
        setBoard(loadedBoard);
        setHistory([loadedBoard]);
        setHistoryIndex(0);
        setPuzzle(gameState.puzzle);
        setTime(gameState.time);
        setDifficulty(gameState.difficulty);
        setSelectedCell(gameState.selectedCell || null);
        setIsComplete(false);
        setHint(null);
    }
  };

  const handleNewGame = () => startNewGame(difficulty);

  const handleCheckSolution = () => {
    if (!puzzle || isComplete) return;

    // First, run standard validation for duplicates
    const boardWithDuplicateErrors = validateBoard(board.map(r => r.map(c => ({...c, notes: new Set(c.notes)}))));
    
    // Then, add errors for incorrect values against the solution
    const finalBoard = boardWithDuplicateErrors.map((row, r) => 
        row.map((cell, c) => {
            if (cell.isError) return cell; // Keep existing duplicate errors

            if (!cell.isGiven && cell.value !== 0 && cell.value !== puzzle.solution[r][c]) {
                return { ...cell, isError: true };
            }
            return cell;
        })
    );
    
    updateBoardState(finalBoard);
  };

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const boardToRestore = history[newIndex].map(row => 
        row.map(cell => ({ ...cell, notes: new Set(cell.notes) }))
      );
      setBoard(boardToRestore);
    }
  }, [history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const boardToRestore = history[newIndex].map(row => 
        row.map(cell => ({ ...cell, notes: new Set(cell.notes) }))
      );
      setBoard(boardToRestore);
    }
  }, [history, historyIndex]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey) {
      if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      }
      if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      }
      return;
    };
    if (!selectedCell || isComplete) return;
    const { row, col } = selectedCell;

    if (e.key >= '1' && e.key <= '9') handleNumberInput(parseInt(e.key, 10));
    else if (e.key === 'Backspace' || e.key === 'Delete') handleErase();
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedCell({ row: Math.max(0, row - 1), col }); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedCell({ row: Math.min(8, row + 1), col }); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); setSelectedCell({ row, col: Math.max(0, col - 1) }); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); setSelectedCell({ row, col: Math.min(8, col + 1) }); }
    else if (e.key.toLowerCase() === 'n') { e.preventDefault(); handleToggleNotesMode(); }
  }, [selectedCell, isComplete, handleNumberInput, handleErase, handleToggleNotesMode, handleUndo, handleRedo]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="bg-slate-900 text-white min-h-screen flex flex-col items-center justify-center p-4 font-sans">
      <header className="text-center mb-4">
        <h1 className="text-4xl font-bold text-cyan-400">Gemini Sudoku</h1>
        <p className="text-slate-400">Your AI-powered Sudoku assistant</p>
      </header>
      
      <main className="w-full flex flex-col lg:flex-row items-start justify-center gap-8">
        <div className="w-full lg:w-auto flex flex-col items-center">
            <TimerPanel time={time} difficulty={difficulty} />
            <SudokuBoard 
                board={board} 
                selectedCell={selectedCell}
                onCellSelect={handleCellSelect} 
            />
            <Controls 
                onNumberInput={handleNumberInput}
                onErase={handleErase} onGetHint={handleGetHint}
                isHintLoading={isHintLoading} difficulty={difficulty}
                onDifficultyChange={handleDifficultyChange}
                isNotesMode={isNotesMode} onToggleNotesMode={handleToggleNotesMode}
                onNewGame={handleNewGame} onSaveGame={handleSaveGame}
                onLoadGame={handleLoadGame} hasSavedGame={hasSavedGame}
                onCheckSolution={handleCheckSolution}
                onUndo={handleUndo} onRedo={handleRedo}
                canUndo={historyIndex > 0}
                canRedo={historyIndex < history.length - 1}
            />
        </div>

        <div className="w-full lg:max-w-md mt-12 lg:mt-0">
            <HintPanel hint={hint} isLoading={isHintLoading} />
        </div>
      </main>

      {isComplete && (
        <div className="fixed inset-0 bg-black/70 flex flex-col items-center justify-center z-50">
          <div className="bg-slate-800 p-8 rounded-lg shadow-2xl text-center border border-slate-700">
            <h2 className="text-3xl font-bold text-cyan-400 mb-2">Congratulations!</h2>
            <p className="text-slate-300 mb-4">You solved the puzzle in {Math.floor(time / 60)}m {time % 60}s.</p>
            <button
              onClick={() => startNewGame(difficulty)}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-md font-semibold transition-colors"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;