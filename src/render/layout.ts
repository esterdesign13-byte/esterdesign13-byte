import type { CellId } from '../domain/board';
import { BOARD } from './theme';

export interface CellPosition {
  column: number;
  row: number;
}

export const CELL_POSITION: Record<CellId, CellPosition> = {
  l1: { column: 1, row: 0 },
  l2: { column: 0, row: 0 },
  l3: { column: 0, row: 1 },
  l4: { column: 1, row: 1 },
  l5: { column: 10, row: 2 },
  l6: { column: 11, row: 2 },
  p1: { column: 10, row: 0 },
  p2: { column: 11, row: 0 },
  p3: { column: 11, row: 1 },
  p4: { column: 10, row: 1 },
  p5: { column: 1, row: 2 },
  p6: { column: 0, row: 2 },
  k1: { column: 2, row: 1 },
  k2: { column: 3, row: 1 },
  k3: { column: 4, row: 1 },
  k4: { column: 5, row: 1 },
  k5: { column: 6, row: 1 },
  k6: { column: 7, row: 1 },
  k7: { column: 8, row: 1 },
  k8: { column: 9, row: 1 },
};

export function cellOrigin(cell: CellId): { x: number; y: number } {
  const position = CELL_POSITION[cell];
  return {
    x: BOARD.marginX + position.column * (BOARD.tile + BOARD.gap),
    y: BOARD.top + position.row * (BOARD.tile + BOARD.gap),
  };
}

export function cellCenter(cell: CellId): { x: number; y: number } {
  const origin = cellOrigin(cell);
  return { x: origin.x + BOARD.tile / 2, y: origin.y + BOARD.tile / 2 };
}
