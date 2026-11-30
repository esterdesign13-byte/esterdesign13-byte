import {
  ASCENSION_POSITION,
  FIRST_TILE,
  MAX_ARCHIVED_GAMES,
  MAX_AUTO_PASSES,
  PIECES_PER_TEAM,
  PROTECTED_ROSETTE_TILE,
  TRACK_LENGTH,
} from './constants';
import { CELL_KIND, cellOf, isRosetteTile } from './board';
import { rollDice } from './dice';
import { describeMove, describePass, describeStart, describeWin } from './messages';
import { blankState, trimEvents } from './state';
import type { ArchivedGame, Capture, GameEvent, GameState, Move, TeamId } from './types';

export interface MoveContext {
  player: string;
  issue: number;
  at: string;
  random?: () => number;
}

export interface MoveResult {
  state: GameState;
  winner: TeamId | null;
  event: GameEvent;
}

export function opponentOf(team: TeamId): TeamId {
  return team === 'laranja' ? 'preto' : 'laranja';
}

export function ascendedCount(state: GameState, team: TeamId): number {
  return state.teams[team].pieces.filter((position) => position === ASCENSION_POSITION).length;
}

export function piecesOnCell(state: GameState, team: TeamId, cell: string): number[] {
  return state.teams[team].pieces.reduce<number[]>((found, position, index) => {
    if (position >= FIRST_TILE && position <= TRACK_LENGTH && cellOf(team, position) === cell) {
      found.push(index);
    }
    return found;
  }, []);
}

function isProtectedPiece(state: GameState, team: TeamId, pieceIndex: number): boolean {
  const tile = state.teams[team].pieces[pieceIndex];
  return tile === PROTECTED_ROSETTE_TILE && isRosetteTile(tile);
}

export function capturesAt(state: GameState, team: TeamId, cell: string): Capture[] {
  if (CELL_KIND[cell as keyof typeof CELL_KIND] !== 'compartilhada') {
    return [];
  }
  const enemy = opponentOf(team);
  return piecesOnCell(state, enemy, cell).map((pieceIndex) => ({ team: enemy, pieceIndex }));
}

function bounceTarget(state: GameState, team: TeamId, target: number): number | null {
  if (target < FIRST_TILE || target > TRACK_LENGTH) {
    return target;
  }
  const cell = cellOf(team, target);
  if (!cell) {
    return target;
  }
  const enemy = opponentOf(team);
  const blocked = piecesOnCell(state, enemy, cell).some((index) => isProtectedPiece(state, enemy, index));
  if (!blocked) {
    return target;
  }
  const bounced = target + 1;
  return bounced > ASCENSION_POSITION ? null : bounced;
}

export function planMove(state: GameState, team: TeamId, position: number, dice: number): Move | null {
  if (position === ASCENSION_POSITION || dice === 0) {
    return null;
  }
  const rawTarget = position + dice;
  if (rawTarget > ASCENSION_POSITION) {
    return null;
  }
  const target = bounceTarget(state, team, rawTarget);
  if (target === null) {
    return null;
  }
  const cell = target <= TRACK_LENGTH ? cellOf(team, target) : null;
  const captures = cell ? capturesAt(state, team, cell) : [];
  return { from: position, to: target, captures, bounced: target !== rawTarget };
}

export function legalMoves(state: GameState): Move[] {
  const team = state.currentTeam;
  const moves: Move[] = [];
  const seen = new Set<string>();

  state.teams[team].pieces.forEach((position) => {
    const move = planMove(state, team, position, state.dice);
    if (!move) {
      return;
    }
    const key = `${move.from}:${move.to}`;
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    moves.push(move);
  });

  return moves;
}

export function findLegalMove(state: GameState, from: number): Move | null {
  return legalMoves(state).find((move) => move.from === from) ?? null;
}

export function resolveTurn(state: GameState, at: string, random: () => number = Math.random): GameState {
  state.dice = rollDice(random);
  let guard = 0;
  while (legalMoves(state).length === 0 && guard < MAX_AUTO_PASSES) {
    state.events.push({
      turn: state.turn,
      at,
      team: state.currentTeam,
      text: describePass(state.currentTeam, state.dice),
    });
    state.currentTeam = opponentOf(state.currentTeam);
    state.dice = rollDice(random);
    guard += 1;
  }
  return trimEvents(state);
}

export function createInitialState(now: string, random: () => number = Math.random): GameState {
  const state = blankState(1, now);
  state.events.push({ turn: 0, at: now, team: state.currentTeam, text: describeStart(state.gameNumber) });
  return resolveTurn(state, now, random);
}

export function applyMove(state: GameState, move: Move, context: MoveContext): MoveResult {
  const next = structuredClone(state);
  const team = next.currentTeam;
  const pieceIndex = next.teams[team].pieces.indexOf(move.from);

  if (pieceIndex === -1) {
    throw new Error(`peça não encontrada na casa ${move.from}`);
  }

  next.teams[team].pieces[pieceIndex] = move.to;
  for (const capture of move.captures) {
    next.teams[capture.team].pieces[capture.pieceIndex] = 0;
  }

  next.turn += 1;
  next.stats[team].moves += 1;
  next.stats[team].captures += move.captures.length;

  const rosette = isRosetteTile(move.to);
  if (rosette) {
    next.stats[team].rosettes += 1;
  }

  const event: GameEvent = {
    turn: next.turn,
    at: context.at,
    team,
    text: describeMove({
      team,
      player: context.player,
      dice: next.dice,
      from: move.from,
      to: move.to,
      captured: move.captures.length,
      bounced: move.bounced,
      rosette,
      ascended: move.to === ASCENSION_POSITION,
    }),
    player: context.player,
    issue: context.issue,
  };
  next.events.push(event);

  if (ascendedCount(next, team) === PIECES_PER_TEAM) {
    const archived = archiveGame(next, team, context.at);
    const nextNumber = next.gameNumber + 1;
    const fresh = blankState(nextNumber, context.at, [...next.archive, archived].slice(-MAX_ARCHIVED_GAMES));
    fresh.events.push({
      turn: 0,
      at: context.at,
      team: opponentOf(team),
      text: describeWin(team, next.gameNumber),
    });
    fresh.events.push({ turn: 0, at: context.at, team: fresh.currentTeam, text: describeStart(nextNumber) });
    resolveTurn(fresh, context.at, context.random);
    return { state: fresh, winner: team, event };
  }

  redirectTurn(next, team, rosette);
  resolveTurn(next, context.at, context.random);
  return { state: next, winner: null, event };
}

function redirectTurn(state: GameState, team: TeamId, rosette: boolean): void {
  if (!rosette) {
    state.currentTeam = opponentOf(team);
  }
}

export function archiveGame(state: GameState, winner: TeamId, at: string): ArchivedGame {
  return {
    gameNumber: state.gameNumber,
    winner,
    startedAt: state.startedAt,
    endedAt: at,
    turns: state.turn,
    players: { ...state.players },
    stats: {
      laranja: { ...state.stats.laranja },
      preto: { ...state.stats.preto },
    },
    mvp: pickMvp(state),
  };
}

export function pickMvp(state: GameState): string | null {
  const movesByPlayer = new Map<string, number>();
  for (const event of state.events) {
    if (event.player) {
      movesByPlayer.set(event.player, (movesByPlayer.get(event.player) ?? 0) + 1);
    }
  }

  let best: string | null = null;
  let bestMoves = 0;
  for (const [player, moves] of movesByPlayer) {
    if (moves > bestMoves) {
      best = player;
      bestMoves = moves;
    }
  }
  return best;
}

export function hasAscendedAll(state: GameState, team: TeamId): boolean {
  return ascendedCount(state, team) === PIECES_PER_TEAM;
}
