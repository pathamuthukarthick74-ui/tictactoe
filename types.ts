
export type Player = 'X' | 'O' | null;

export interface GameState {
  board: Player[];
  isXNext: boolean;
  winner: Player | 'Draw';
  winningLine: number[] | null;
}

export interface AIResponse {
  move: number;
  commentary: string;
}

export enum GameMode {
  PVP = 'PVP',
  PVE = 'PVE'
}
