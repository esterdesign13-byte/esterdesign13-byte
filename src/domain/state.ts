import {
  MAX_ARCHIVED_GAMES,
  MAX_EVENTS_IN_STATE,
  PIECES_PER_TEAM,
  STATE_VERSION,
} from './constants';
import type { ArchivedGame, GameState, TeamId, TeamStats } from './types';

export function emptyStats(): TeamStats {
  return { moves: 0, captures: 0, rosettes: 0 };
}

export function blankState(gameNumber: number, now: string, archive: ArchivedGame[] = []): GameState {
  return {
    version: STATE_VERSION,
    gameNumber,
    startedAt: now,
    currentTeam: 'laranja',
    dice: 0,
    turn: 0,
    teams: {
      laranja: { pieces: Array.from({ length: PIECES_PER_TEAM }, () => 0) },
      preto: { pieces: Array.from({ length: PIECES_PER_TEAM }, () => 0) },
    },
    players: {},
    stats: { laranja: emptyStats(), preto: emptyStats() },
    events: [],
    archive: archive.slice(-MAX_ARCHIVED_GAMES),
    lastIssue: null,
  };
}

export function serializeState(state: GameState): string {
  return `${JSON.stringify(state, null, 2)}\n`;
}

export function parseState(json: string): GameState {
  const parsed = JSON.parse(json) as Partial<GameState>;

  if (!parsed.teams?.laranja?.pieces || !parsed.teams?.preto?.pieces) {
    throw new Error('estado inválido: peças ausentes');
  }

  const state: GameState = {
    version: parsed.version ?? STATE_VERSION,
    gameNumber: parsed.gameNumber ?? 1,
    startedAt: parsed.startedAt ?? new Date().toISOString(),
    currentTeam: parsed.currentTeam === 'preto' ? 'preto' : 'laranja',
    dice: clampDice(parsed.dice),
    turn: parsed.turn ?? 0,
    teams: {
      laranja: { pieces: parsed.teams.laranja.pieces.slice() },
      preto: { pieces: parsed.teams.preto.pieces.slice() },
    },
    players: parsed.players ?? {},
    stats: {
      laranja: { ...emptyStats(), ...parsed.stats?.laranja },
      preto: { ...emptyStats(), ...parsed.stats?.preto },
    },
    events: parsed.events ?? [],
    archive: (parsed.archive ?? []).slice(-MAX_ARCHIVED_GAMES),
    lastIssue: parsed.lastIssue ?? null,
  };

  for (const team of ['laranja', 'preto'] as const) {
    if (state.teams[team].pieces.length !== PIECES_PER_TEAM) {
      throw new Error(`estado inválido: o time ${team} precisa ter ${PIECES_PER_TEAM} peças`);
    }
  }

  return state;
}

function clampDice(value: number | undefined): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 0;
  }
  return Math.min(4, Math.max(0, Math.trunc(value)));
}

export function trimEvents(state: GameState): GameState {
  if (state.events.length > MAX_EVENTS_IN_STATE) {
    state.events = state.events.slice(-MAX_EVENTS_IN_STATE);
  }
  return state;
}

export function statsFor(state: GameState, team: TeamId): TeamStats {
  return state.stats[team];
}
