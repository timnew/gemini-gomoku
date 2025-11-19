import { GoogleGenAI, Type } from "@google/genai";
import { Player, MoveResult } from "../types";
import { BOARD_SIZE } from "../utils/gameLogic";

// Helper to initialize the AI client safely
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY is not defined in environment variables.");
  }
  return new GoogleGenAI({ apiKey });
};

export const getAiMove = async (
  board: Player[][],
  aiPlayer: Player
): Promise<MoveResult> => {
  try {
    const ai = getAiClient();
    const modelId = "gemini-2.5-flash";

    // Convert board to a simplified string format for the prompt
    // 0 = Empty, 1 = Black, 2 = White
    const boardString = JSON.stringify(board);
    const playerColor = aiPlayer === Player.Black ? "Black (1)" : "White (2)";
    const opponentColor = aiPlayer === Player.Black ? "White (2)" : "Black (1)";

    const prompt = `
      You are a Grandmaster Gomoku (Five-in-a-Row) player.
      The board size is ${BOARD_SIZE}x${BOARD_SIZE}.
      You are playing as ${playerColor}. Your opponent is ${opponentColor}.
      
      Current Board State (2D Array, 0=Empty, 1=Black, 2=White):
      ${boardString}

      Rules:
      1. Black plays first.
      2. Connect exactly 5 stones in a row (horizontal, vertical, or diagonal) to win.
      3. Block the opponent if they have 3 or 4 in a row.
      4. Create open 3s and 4s to set up a win.
      
      Task:
      Analyze the board and determine the absolute best coordinate (x, y) for your next move.
      x is the column index (0-${BOARD_SIZE - 1}), y is the row index (0-${BOARD_SIZE - 1}).
      The chosen cell MUST be empty (0).

      Return JSON format.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            x: { type: Type.INTEGER, description: "Column index (0-14)" },
            y: { type: Type.INTEGER, description: "Row index (0-14)" },
            reasoning: { type: Type.STRING, description: "Short strategic reasoning for the move" }
          },
          required: ["x", "y", "reasoning"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");

    const result = JSON.parse(text) as MoveResult;
    
    // Validate move locally to be safe
    if (
        result.x < 0 || 
        result.x >= BOARD_SIZE || 
        result.y < 0 || 
        result.y >= BOARD_SIZE || 
        board[result.y][result.x] !== Player.None
    ) {
        // Fallback: Find first empty spot if AI hallucinates an invalid move (rare but possible)
        console.warn("AI returned invalid move, using fallback:", result);
        for(let y=0; y<BOARD_SIZE; y++) {
            for(let x=0; x<BOARD_SIZE; x++) {
                if(board[y][x] === Player.None) {
                    return { x, y, reasoning: "Fallback move (AI invalid)" };
                }
            }
        }
    }

    return result;

  } catch (error) {
    console.error("Gemini AI Error:", error);
    // Basic fallback random move if API fails
    const availableMoves: MoveResult[] = [];
    for(let y=0; y<BOARD_SIZE; y++) {
        for(let x=0; x<BOARD_SIZE; x++) {
            if(board[y][x] === Player.None) {
                availableMoves.push({ x, y, reasoning: "Random fallback (API Error)" });
            }
        }
    }
    if (availableMoves.length > 0) {
         return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
    throw error;
  }
};