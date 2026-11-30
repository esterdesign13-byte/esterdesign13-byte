export type TeamId = 'laranja' | 'preto';

export interface TeamState {
  pieces: number[];
}

export interface TeamStats {
  moves: number;
  captures: number;
  rosettes: number;
}

export interface GameEvent {
  turn: number;
  at: string;
  team: TeamId;
  text: string;
  player?: string;
  issue?: number;
}

export interface ArchivedGame {
  gameNumber: number;
  winner: TeamId;
  startedAt: string;
  endedAt: string;
  turns: number;
  players: Record<string, TeamId>;
  stats: Record<TeamId, TeamStats>;
  mvp: string | null;
}

export interface GameState {
  version: number;
  gameNumber: number;
  startedAt: string;
  currentTeam: TeamId;
  dice: number;
  turn: number;
  teams: Record<TeamId, TeamState>;
  players: Record<string, TeamId>;
  stats: Record<TeamId, TeamStats>;
  events: GameEvent[];
  archive: ArchivedGame[];
  lastIssue: number | null;
}

export interface Capture {
  team: TeamId;
  pieceIndex: number;
}

export interface Move {
  from: number;
  to: number;
  captures: Capture[];
  bounced: boolean;
}
