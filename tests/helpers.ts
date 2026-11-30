import { PIECES_PER_TEAM } from '../src/domain/constants';
import { blankState } from '../src/domain/state';
import type { GameState, TeamId } from '../src/domain/types';

export const FIXED_NOW = '2026-11-30T18:00:00.000Z';

export function diceSequence(values: readonly number[]): () => number {
  const sums = [...values];
  let faces: number[] = [];
  return () => {
    if (faces.length === 0) {
      const sum = sums.shift() ?? 0;
      faces = Array.from({ length: 4 }, (_, index) => (index < sum ? 0.9 : 0.1));
    }
    return faces.shift() ?? 0.1;
  };
}

export function makeState(options: {
  laranja?: number[];
  preto?: number[];
  dice?: number;
  team?: TeamId;
  turn?: number;
  players?: Record<string, TeamId>;
  gameNumber?: number;
} = {}): GameState {
  const state = blankState(options.gameNumber ?? 1, FIXED_NOW);
  state.currentTeam = options.team ?? 'laranja';
  state.dice = options.dice ?? 0;
  state.turn = options.turn ?? 0;
  state.players = options.players ?? {};

  const laranja = options.laranja ?? Array.from({ length: PIECES_PER_TEAM }, () => 0);
  const preto = options.preto ?? Array.from({ length: PIECES_PER_TEAM }, () => 0);
  state.teams.laranja.pieces = laranja.slice(0, PIECES_PER_TEAM);
  state.teams.preto.pieces = preto.slice(0, PIECES_PER_TEAM);
  return state;
}
