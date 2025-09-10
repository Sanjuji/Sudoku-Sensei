export type HighlightType = 'cause' | 'effect' | null;

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface CellData {
  value: number; // 0 for empty
  isGiven: boolean;
  isError: boolean;
  isConflict: boolean;
  notes: Set<number>;
  highlightType: HighlightType;
}

export interface Puzzle {
  problem: number[][];
  solution: number[][];
  difficulty: Difficulty;
}

export interface RelatedCell {
    row: number;
    col: number;
    type: 'cause' | 'effect';
}

export interface Hint {
  strategyName: string;
  difficulty: string;
  cell: {
    row: number;
    col: number;
  };
  value: number;
  explanation: string;
  stepByStep: string[];
  relatedCells: RelatedCell[];
}