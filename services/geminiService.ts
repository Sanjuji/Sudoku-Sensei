import { GoogleGenAI, Type } from "@google/genai";
import type { CellData, Hint } from '../types';

const HINT_SCHEMA = {
    type: Type.OBJECT,
    properties: {
      strategyName: { type: Type.STRING, description: "The name of the Sudoku strategy used (e.g., Naked Single, Hidden Pair, X-Wing, Swordfish)." },
      difficulty: { type: Type.STRING, description: "The difficulty of the strategy (Beginner, Intermediate, Advanced, Expert)." },
      cell: {
        type: Type.OBJECT,
        properties: {
          row: { type: Type.INTEGER, description: "The zero-indexed row of the cell to fill." },
          col: { type: Type.INTEGER, description: "The zero-indexed column of the cell to fill." },
        },
        required: ["row", "col"],
      },
      value: { type: Type.INTEGER, description: "The number to place in the identified cell." },
      explanation: { type: Type.STRING, description: "A concise, high-level explanation of the move and strategy." },
      stepByStep: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "A detailed, step-by-step guide on how to apply the strategy to find the solution."
      },
      relatedCells: {
          type: Type.ARRAY,
          items: {
              type: Type.OBJECT,
              properties: {
                  row: { type: Type.INTEGER },
                  col: { type: Type.INTEGER },
                  type: { type: Type.STRING, description: "'cause' for cells that are part of the pattern, 'effect' for the target cell being filled."}
              },
              required: ["row", "col", "type"]
          },
          description: "An array of cells related to the strategy for visual highlighting. 'cause' cells form the logical basis for the move."
      }
    },
    required: ["strategyName", "difficulty", "cell", "value", "explanation", "stepByStep", "relatedCells"]
};

export async function getSudokuHint(board: CellData[][]): Promise<Hint | null> {
  if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
    return Promise.reject("API key not configured.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const boardString = board.map(row => row.map(cell => cell.value).join(',')).join('\n');

  const prompt = `
You are a world-class Sudoku expert and teacher, with deep knowledge of over 100 advanced and speed-solving strategies. Your task is to analyze the given Sudoku board and provide a single, actionable hint.

1.  **Analyze the Board**: The input is a 9x9 grid where '0' represents an empty cell.
2.  **Select a Strategy**: Choose the simplest possible strategy that can be applied to the current board state. Your repertoire should include everything from basic 'Naked Singles' to expert-level techniques like 'Skyscraper', '2-String Kite', 'XY-Wing', 'Swordfish', 'Jellyfish', and 'Forcing Chains'.
3.  **Identify Key Cells**: Pinpoint the exact cells involved in this strategy. The "cause" cells are those that create the logical pattern. The "effect" cell is the one that can be filled as a result.
4.  **Format the Output**: Your response MUST be a single JSON object that strictly adheres to the provided schema. Do not output markdown or any other text outside the JSON structure.

Here is the current Sudoku board:
${boardString}

Analyze the board, identify the next logical move, and provide a detailed, educational hint that teaches the user how to find the solution themselves. Ensure the 'relatedCells' array is populated correctly to allow for visual highlighting of the strategy on the board.
`;

  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: HINT_SCHEMA,
          temperature: 0.2,
        },
    });

    const jsonText = response.text.trim();
    const hintData = JSON.parse(jsonText);

    if (hintData && hintData.cell && typeof hintData.cell.row === 'number' && Array.isArray(hintData.relatedCells)) {
        return hintData as Hint;
    } else {
        throw new Error("Invalid hint format received from API");
    }
  } catch (error) {
    console.error("Error fetching hint from Gemini API:", error);
    throw new Error("Could not retrieve a valid hint.");
  }
}