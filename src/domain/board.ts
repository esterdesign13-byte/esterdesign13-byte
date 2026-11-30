import { ROSETTE_TILES, TRACK_LENGTH } from './constants';
import type { TeamId } from './types';

const LARANJA_HOME = ['l1', 'l2', 'l3', 'l4'] as const;
const LARANJA_EXIT = ['l5', 'l6'] as const;
const CORRIDOR = ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'] as const;
const PRETO_HOME = ['p1', 'p2', 'p3', 'p4'] as const;
const PRETO_EXIT = ['p5', 'p6'] as const;

export type CellId =
  | (typeof LARANJA_HOME)[number]
  | (typeof LARANJA_EXIT)[number]
  | (typeof CORRIDOR)[number]
  | (typeof PRETO_HOME)[number]
  | (typeof PRETO_EXIT)[number];

export type CellKind = 'laranja' | 'preto' | 'compartilhada';

export const CORRIDOR_CELLS: readonly CellId[] = CORRIDOR;

export const CELL_KIND: Record<CellId, CellKind> = {
  l1: 'laranja',
  l2: 'laranja',
  l3: 'laranja',
  l4: 'laranja',
  l5: 'laranja',
  l6: 'laranja',
  p1: 'preto',
  p2: 'preto',
  p3: 'preto',
  p4: 'preto',
  p5: 'preto',
  p6: 'preto',
  k1: 'compartilhada',
  k2: 'compartilhada',
  k3: 'compartilhada',
  k4: 'compartilhada',
  k5: 'compartilhada',
  k6: 'compartilhada',
  k7: 'compartilhada',
  k8: 'compartilhada',
};

export const ALL_CELLS: readonly CellId[] = [
  ...LARANJA_HOME,
  ...LARANJA_EXIT,
  ...CORRIDOR,
  ...PRETO_HOME,
  ...PRETO_EXIT,
];

export const TRACKS: Record<TeamId, readonly CellId[]> = {
  laranja: [...LARANJA_HOME, ...CORRIDOR, ...LARANJA_EXIT],
  preto: [...PRETO_HOME, ...[...CORRIDOR].reverse(), ...PRETO_EXIT],
};

export function cellOf(team: TeamId, tile: number): CellId | null {
  if (tile < 1 || tile > TRACK_LENGTH) {
    return null;
  }
  return TRACKS[team][tile - 1] ?? null;
}

export function tileOf(team: TeamId, cell: CellId): number | null {
  const index = TRACKS[team].indexOf(cell);
  return index === -1 ? null : index + 1;
}

export function isRosetteTile(tile: number): boolean {
  return ROSETTE_TILES.includes(tile);
}

export function rosetteCells(): readonly CellId[] {
  const cells: CellId[] = [];
  for (const team of ['laranja', 'preto'] as const) {
    for (const tile of ROSETTE_TILES) {
      const cell = cellOf(team, tile);
      if (cell && !cells.includes(cell)) {
        cells.push(cell);
      }
    }
  }
  return cells;
}

export function privateCells(team: TeamId): readonly CellId[] {
  return ALL_CELLS.filter((cell) => CELL_KIND[cell] === team);
}
