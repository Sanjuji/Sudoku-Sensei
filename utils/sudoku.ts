import type { CellData, Puzzle, Difficulty } from './types';

// Using a few verified, hardcoded puzzles. A real app would use a generator algorithm.
const puzzles: Puzzle[] = [
  {
    difficulty: 'Easy',
    problem: [
      [5, 3, 0, 0, 7, 0, 0, 0, 0],
      [6, 0, 0, 1, 9, 5, 0, 0, 0],
      [0, 9, 8, 0, 0, 0, 0, 6, 0],
      [8, 0, 0, 0, 6, 0, 0, 0, 3],
      [4, 0, 0, 8, 0, 3, 0, 0, 1],
      [7, 0, 0, 0, 2, 0, 0, 0, 6],
      [0, 6, 0, 0, 0, 0, 2, 8, 0],
      [0, 0, 0, 4, 1, 9, 0, 0, 5],
      [0, 0, 0, 0, 8, 0, 0, 7, 9],
    ],
    solution: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 9],
    ],
  },
   {
    difficulty: 'Medium',
    problem: [
      [0,0,0,2,6,0,7,0,1],
      [6,8,0,0,7,0,0,9,0],
      [1,9,0,0,0,4,5,0,0],
      [8,2,0,1,0,0,0,4,0],
      [0,0,4,6,0,2,9,0,0],
      [0,5,0,0,0,3,0,2,8],
      [0,0,9,3,0,0,0,7,4],
      [0,4,0,0,5,0,0,3,6],
      [7,0,3,0,1,8,0,0,0]
    ],
    solution: [
      [4,3,5,2,6,9,7,8,1],
      [6,8,2,5,7,1,4,9,3],
      [1,9,7,8,3,4,5,6,2],
      [8,2,6,1,9,5,3,4,7],
      [3,7,4,6,8,2,9,1,5],
      [9,5,1,7,4,3,6,2,8],
      [5,1,9,3,2,6,8,7,4],
      [2,4,8,9,5,7,1,3,6],
      [7,6,3,4,1,8,2,5,9]
    ]
  },
  {
    difficulty: 'Hard',
    problem: [
      [8,0,0,0,0,0,0,0,0],
      [0,0,3,6,0,0,0,0,0],
      [0,7,0,0,9,0,2,0,0],
      [0,5,0,0,0,7,0,0,0],
      [0,0,0,0,4,5,7,0,0],
      [0,0,0,1,0,0,0,3,0],
      [0,0,1,0,0,0,0,6,8],
      [0,0,8,5,0,0,0,1,0],
      [0,9,0,0,0,0,4,0,0]
    ],
    solution: [
      [8,1,2,7,5,3,6,4,9],
      [9,4,3,6,8,2,1,7,5],
      [6,7,5,4,9,1,2,8,3],
      [1,5,4,2,3,7,8,9,6],
      [3,6,9,8,4,5,7,2,1],
      [2,8,7,1,6,9,5,3,4],
      [5,2,1,9,7,4,3,6,8],
      [4,3,8,5,2,6,9,1,7],
      [7,9,6,3,1,8,4,5,2]
    ]
  }
];

export function generatePuzzle(difficulty: Difficulty): Puzzle {
  const availablePuzzles = puzzles.filter(p => p.difficulty === difficulty);
  if (availablePuzzles.length === 0) {
    // Fallback to any puzzle if no puzzles for the selected difficulty are found
    console.warn(`No puzzles found for difficulty: ${difficulty}. Picking a medium one.`);
    const mediumPuzzles = puzzles.filter(p => p.difficulty === 'Medium');
    if (mediumPuzzles.length > 0) return mediumPuzzles[0];
    return puzzles[0]; // ultimate fallback
  }
  return availablePuzzles[Math.floor(Math.random() * availablePuzzles.length)];
}

export function isBoardCompleteAndCorrect(board: CellData[][], solution: number[][]): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c].value === 0 || board[r][c].value !== solution[r][c] || board[r][c].isError) {
        return false;
      }
    }
  }
  return true;
}

export function validateBoard(board: CellData[][]): CellData[][] {
  const newBoard = board.map(row => row.map(cell => ({ ...cell, isError: false, notes: new Set(cell.notes) })));

  // Check rows and columns for duplicates
  for (let i = 0; i < 9; i++) {
    const rowValues = new Map<number, number[]>();
    const colValues = new Map<number, number[]>();
    for (let j = 0; j < 9; j++) {
      const rowVal = newBoard[i][j].value;
      if (rowVal !== 0) {
        if (!rowValues.has(rowVal)) rowValues.set(rowVal, []);
        rowValues.get(rowVal)!.push(j);
      }
      const colVal = newBoard[j][i].value;
      if (colVal !== 0) {
        if (!colValues.has(colVal)) colValues.set(colVal, []);
        colValues.get(colVal)!.push(j);
      }
    }
    
    for (const cols of rowValues.values()) {
      if (cols.length > 1) {
        cols.forEach(c => newBoard[i][c].isError = true);
      }
    }
    for (const rows of colValues.values()) {
      if (rows.length > 1) {
        rows.forEach(r => newBoard[r][i].isError = true);
      }
    }
  }

  // Check 3x3 boxes for duplicates
  for (let boxRow = 0; boxRow < 3; boxRow++) {
    for (let boxCol = 0; boxCol < 3; boxCol++) {
      const boxValues = new Map<number, {r: number, c: number}[]>();
      for (let r = boxRow * 3; r < boxRow * 3 + 3; r++) {
        for (let c = boxCol * 3; c < boxCol * 3 + 3; c++) {
          const val = newBoard[r][c].value;
          if (val !== 0) {
            if (!boxValues.has(val)) boxValues.set(val, []);
            boxValues.get(val)!.push({r, c});
          }
        }
      }
      for (const cells of boxValues.values()) {
        if (cells.length > 1) {
          cells.forEach(cell => newBoard[cell.r][cell.c].isError = true);
        }
      }
    }
  }

  return newBoard;
}