
import { GoogleGenAI, Type } from "@google/genai";
import { Player, AIResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAIMove = async (board: Player[], aiPlayer: 'X' | 'O'): Promise<AIResponse> => {
  const prompt = `
    You are a competitive Tic-Tac-Toe player playing as ${aiPlayer}.
    The current board state is: ${JSON.stringify(board)}.
    Indices are 0-8 (top-left to bottom-right).
    Null represents an empty square.
    
    Tasks:
    1. Select the best move index (0-8) that is currently null.
    2. Provide a short, witty, and competitive piece of commentary about your move or the game.
    
    Respond in JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            move: {
              type: Type.NUMBER,
              description: 'The index of the board to place the mark (0-8).'
            },
            commentary: {
              type: Type.STRING,
              description: 'Short witty commentary.'
            }
          },
          required: ['move', 'commentary']
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    // Validation: if Gemini returns an invalid move, fallback to first available
    if (board[result.move] !== null) {
      const firstAvailable = board.findIndex(cell => cell === null);
      return { move: firstAvailable, commentary: "I'll let you have this one... wait, no I won't." };
    }
    
    return result;
  } catch (error) {
    console.error("Gemini AI error:", error);
    // Fallback logic
    const firstAvailable = board.findIndex(cell => cell === null);
    return { move: firstAvailable, commentary: "System overload... or just a really good move on my part." };
  }
};
