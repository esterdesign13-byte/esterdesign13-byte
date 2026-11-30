import { ALL_CELLS, CELL_KIND, TRACKS, cellOf, rosetteCells, tileOf } from '../domain/board';
import { BOARD, PALETTE, PIECE_SIZE, TYPO } from './theme';
import { TEAM_LABEL } from '../domain/constants';
import { PIECES_PER_TEAM } from '../domain/constants';
import type { CellId } from '../domain/board';
import type { GameState, TeamId } from '../domain/types';
import { ascendedCount } from '../domain/engine';
import { kitten, paw, round, teamKittenColors } from './kitten';
import { cellCenter, cellOrigin } from './layout';

const THREAD_OFFSET = 5;
const CHIP_WIDTH = 268;
const CHIP_HEIGHT = 34;
const LEGEND_SWATCH = 14;
const HOME_SLOT_SPACING = 28;
const HOME_SLOT_RADIUS = 9;
const HOME_KITTEN_SIZE = 22;
const COMPACT_COLUMNS = 3;
const TWO_KITTEN_LIMIT = 2;
const FOUR_KITTEN_LIMIT = 4;
const TWO_COLUMNS = 2;
const THREE_COLUMNS = 3;

export function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

interface TextOptions {
  x: number;
  y: number;
  text: string;
  size: number;
  fill: string;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
  opacity?: number;
  family?: string;
}

function text(options: TextOptions): string {
  const anchor = options.anchor ?? 'start';
  const weight = options.weight ?? 400;
  const opacity = options.opacity ?? 1;
  return `<text x="${round(options.x)}" y="${round(options.y)}" font-family="${options.family ?? TYPO.family}" font-size="${options.size}" font-weight="${weight}" fill="${options.fill}" text-anchor="${anchor}" opacity="${opacity}">${escapeXml(options.text)}</text>`;
}

function tileFill(cell: CellId): string {
  const kind = CELL_KIND[cell];
  if (kind === 'laranja') {
    return PALETTE.orangeSoft;
  }
  if (kind === 'preto') {
    return PALETTE.blackSoft;
  }
  return PALETTE.shared;
}

function tileStroke(cell: CellId): string {
  const kind = CELL_KIND[cell];
  if (kind === 'laranja') {
    return PALETTE.orange;
  }
  if (kind === 'preto') {
    return PALETTE.blackTrack;
  }
  return PALETTE.sharedEdge;
}

function smoothPath(points: ReadonlyArray<{ x: number; y: number }>): string {
  if (points.length === 0) {
    return '';
  }
  const first = points[0];
  let path = `M ${round(first.x)} ${round(first.y)}`;
  for (let index = 1; index < points.length - 1; index += 1) {
    const current = points[index];
    const next = points[index + 1];
    const midX = (current.x + next.x) / 2;
    const midY = (current.y + next.y) / 2;
    path += ` Q ${round(current.x)} ${round(current.y)} ${round(midX)} ${round(midY)}`;
  }
  const last = points[points.length - 1];
  path += ` L ${round(last.x)} ${round(last.y)}`;
  return path;
}

function chevrons(points: ReadonlyArray<{ x: number; y: number }>, color: string): string {
  const marks: string[] = [];
  const step = 3;
  for (let index = 0; index < points.length - 1; index += step) {
    const from = points[index];
    const to = points[index + 1];
    const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2;
    marks.push(
      `<path d="M -4 -3.2 L 2 0 L -4 3.2" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="translate(${round(midX)} ${round(midY)}) rotate(${round(angle)})" opacity="0.75"/>`,
    );
  }
  return marks.join('');
}

function thread(team: TeamId): string {
  const color = team === 'laranja' ? PALETTE.orangeTrack : PALETTE.blackTrack;
  const offset = team === 'laranja' ? -THREAD_OFFSET : THREAD_OFFSET;
  const points = TRACKS[team].map((cell) => {
    const center = cellCenter(cell);
    return { x: center.x, y: center.y + offset };
  });
  return [
    `<path d="${smoothPath(points)}" fill="none" stroke="${color}" stroke-width="2.4" stroke-dasharray="7 5" opacity="0.55" stroke-linecap="round"/>`,
    chevrons(points, color),
  ].join('');
}

function tile(cell: CellId): string {
  const origin = cellOrigin(cell);
  const shared = CELL_KIND[cell] === 'compartilhada';
  const dash = shared ? ' stroke-dasharray="5 4"' : '';
  const laranjaTile = tileOf('laranja', cell);
  const pretoTile = tileOf('preto', cell);
  const labels: string[] = [];

  if (laranjaTile) {
    labels.push(
      text({
        x: origin.x + 6,
        y: origin.y + BOARD.tile - 6,
        text: String(laranjaTile),
        size: TYPO.number,
        fill: PALETTE.orangeDeep,
        weight: 700,
        opacity: 0.8,
      }),
    );
  }
  if (pretoTile) {
    labels.push(
      text({
        x: origin.x + BOARD.tile - 6,
        y: origin.y + 14,
        text: String(pretoTile),
        size: TYPO.number,
        fill: PALETTE.blackDeep,
        weight: 700,
        anchor: 'end',
        opacity: 0.8,
      }),
    );
  }

  return [
    `<rect x="${origin.x}" y="${origin.y}" width="${BOARD.tile}" height="${BOARD.tile}" rx="10" fill="${tileFill(cell)}" stroke="${tileStroke(cell)}" stroke-width="1.4"${dash}/>`,
    ...labels,
  ].join('');
}

function countByCell(state: GameState, team: TeamId): Map<CellId, number> {
  const counts = new Map<CellId, number>();
  for (const position of state.teams[team].pieces) {
    const cell = cellOf(team, position);
    if (!cell) {
      continue;
    }
    counts.set(cell, (counts.get(cell) ?? 0) + 1);
  }
  return counts;
}

function sizeForCount(count: number, shrunk: boolean): number {
  if (count === 1) {
    return shrunk ? PIECE_SIZE.grid : PIECE_SIZE.single;
  }
  if (count === 2) {
    return shrunk ? PIECE_SIZE.grid - 2 : PIECE_SIZE.pair;
  }
  return count <= 4 ? PIECE_SIZE.grid : PIECE_SIZE.tiny;
}

function slotGrid(count: number, columns: number): Array<[number, number]> {
  const rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    return [(column + 0.5) / columns, (row + 0.5) / rows];
  });
}

function kittenColumns(count: number, shrunk: boolean): number {
  if (shrunk) {
    return COMPACT_COLUMNS;
  }
  if (count <= TWO_KITTEN_LIMIT) {
    return count;
  }
  if (count <= FOUR_KITTEN_LIMIT) {
    return TWO_COLUMNS;
  }
  return THREE_COLUMNS;
}

function placeKittens(
  cell: CellId,
  team: TeamId,
  count: number,
  shrunk: boolean,
  verticalBand: readonly [number, number] | null,
): string {
  const origin = cellOrigin(cell);
  const colors = teamKittenColors(team);
  const size = sizeForCount(count, shrunk);
  const columns = kittenColumns(count, shrunk);

  return slotGrid(count, columns)
    .map(([slotX, slotY]) => {
      const localY = verticalBand
        ? verticalBand[0] + (verticalBand[1] - verticalBand[0]) * slotY
        : 0.18 + 0.64 * slotY;
      return kitten({
        x: origin.x + BOARD.tile * slotX,
        y: origin.y + BOARD.tile * localY,
        size,
        ...colors,
      });
    })
    .join('');
}

function kittenLayer(state: GameState): string {
  const laranjaCounts = countByCell(state, 'laranja');
  const pretoCounts = countByCell(state, 'preto');
  const parts: string[] = [];

  for (const cell of ALL_CELLS) {
    const orange = laranjaCounts.get(cell) ?? 0;
    const black = pretoCounts.get(cell) ?? 0;
    if (orange === 0 && black === 0) {
      continue;
    }
    if (orange > 0 && black > 0) {
      parts.push(placeKittens(cell, 'laranja', orange, true, [0.16, 0.46]));
      parts.push(placeKittens(cell, 'preto', black, true, [0.54, 0.84]));
      continue;
    }
    parts.push(placeKittens(cell, orange > 0 ? 'laranja' : 'preto', orange || black, false, null));
  }

  return parts.join('');
}

function header(state: GameState): string {
  const team = state.currentTeam;
  const chipColor = team === 'laranja' ? PALETTE.orangeDeep : PALETTE.blackDeep;
  const chipFill = team === 'laranja' ? PALETTE.orangeSoft : PALETTE.blackSoft;
  const chipX = BOARD.width - BOARD.marginX - CHIP_WIDTH;
  const runners = Object.keys(state.players).length;
  const subtitle = `Partida #${state.gameNumber} · jogada ${state.turn} · ${runners} ${runners === 1 ? 'jogador' : 'jogadores'}`;

  return [
    text({ x: BOARD.marginX, y: 46, text: 'Corrida dos Gatinhos', size: TYPO.title, fill: PALETTE.ink, weight: 700 }),
    text({ x: BOARD.marginX, y: 68, text: subtitle, size: TYPO.subtitle, fill: PALETTE.inkSoft }),
    `<rect x="${chipX}" y="26" width="${CHIP_WIDTH}" height="${CHIP_HEIGHT}" rx="${CHIP_HEIGHT / 2}" fill="${chipFill}" stroke="${chipColor}" stroke-width="1.4"/>`,
    text({
      x: chipX + CHIP_WIDTH / 2,
      y: 48,
      text: `Vez dos ${TEAM_LABEL[team]} · dado ${state.dice}`,
      size: TYPO.label,
      fill: chipColor,
      weight: 700,
      anchor: 'middle',
    }),
  ].join('');
}

function footer(state: GameState): string {
  const y = BOARD.legendRow;
  const sharedX = BOARD.marginX;
  const rosetteX = BOARD.marginX + 250;
  const orange = ascendedCount(state, 'laranja');
  const black = ascendedCount(state, 'preto');

  return [
    '<rect x="' + sharedX + '" y="' + (y - 11) + '" width="' + LEGEND_SWATCH + '" height="' + LEGEND_SWATCH + '" rx="4" fill="' + PALETTE.shared + '" stroke="' + PALETTE.sharedEdge + '" stroke-width="1.2" stroke-dasharray="4 3"/>',
    text({ x: sharedX + 22, y, text: 'corredor compartilhado', size: TYPO.label, fill: PALETTE.inkSoft }),
    paw({ x: rosetteX + 8, y: y - 4, size: 18, color: PALETTE.rosette, opacity: 0.85 }),
    text({ x: rosetteX + 22, y, text: 'roseta: turno extra', size: TYPO.label, fill: PALETTE.inkSoft }),
    text({
      x: BOARD.width - BOARD.marginX,
      y: BOARD.ascendedRow,
      text: `${TEAM_LABEL.laranja}: ${orange} de 7 ascenderam`,
      size: TYPO.label,
      fill: PALETTE.orangeDeep,
      anchor: 'end',
      weight: 700,
    }),
    text({
      x: BOARD.marginX,
      y: BOARD.ascendedRow,
      text: `${TEAM_LABEL.preto}: ${black} de 7 ascenderam`,
      size: TYPO.label,
      fill: PALETTE.blackDeep,
      weight: 700,
    }),
  ].join('');
}

function homeSlots(state: GameState, team: TeamId, startX: number): string {
  const centerY = BOARD.homePanel.y + 38;
  const waiting = state.teams[team].pieces.filter((position) => position === 0).length;
  const colors = teamKittenColors(team);
  const accent = team === 'laranja' ? PALETTE.orange : PALETTE.blackTrack;
  const parts: string[] = [];

  for (let index = 0; index < PIECES_PER_TEAM; index += 1) {
    const x = startX + index * HOME_SLOT_SPACING;
    parts.push(
      `<circle cx="${x}" cy="${centerY}" r="${HOME_SLOT_RADIUS}" fill="none" stroke="${accent}" stroke-width="1.2" opacity="0.28"/>`,
    );
    if (index < waiting) {
      parts.push(kitten({ x, y: centerY, size: HOME_KITTEN_SIZE, ...colors }));
    }
  }

  return parts.join('');
}

function homePanel(state: GameState): string {
  const panel = BOARD.homePanel;
  const middle = BOARD.marginX + (BOARD.width - BOARD.marginX * 2) / 2;
  const leftStart = BOARD.marginX + 16;
  const rightStart = middle + 16;

  return [
    `<rect x="${BOARD.marginX}" y="${panel.y}" width="${BOARD.width - BOARD.marginX * 2}" height="${panel.height}" rx="12" fill="${PALETTE.paper}" stroke="${PALETTE.cardEdge}" stroke-width="1.2"/>`,
    `<line x1="${middle}" y1="${panel.y + 12}" x2="${middle}" y2="${panel.y + panel.height - 12}" stroke="${PALETTE.cardEdge}" stroke-width="1.2"/>`,
    text({
      x: BOARD.marginX + 16,
      y: panel.y + 18,
      text: `Toca · ${TEAM_LABEL.laranja}`,
      size: TYPO.tiny,
      fill: PALETTE.orangeDeep,
      weight: 700,
    }),
    text({
      x: middle + 16,
      y: panel.y + 18,
      text: `Toca · ${TEAM_LABEL.preto}`,
      size: TYPO.tiny,
      fill: PALETTE.blackDeep,
      weight: 700,
    }),
    homeSlots(state, 'laranja', leftStart),
    homeSlots(state, 'preto', rightStart),
  ].join('');
}

export function renderBoardSvg(state: GameState): string {
  const tiles = ALL_CELLS.map(tile).join('');
  const rosettes = rosetteCells()
    .map((cell) => {
      const center = cellCenter(cell);
      return paw({ x: center.x, y: center.y + 4, size: 30, color: PALETTE.rosette, opacity: 0.28 });
    })
    .join('');

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BOARD.width} ${BOARD.height}" width="${BOARD.width}" height="${BOARD.height}" role="img" aria-label="Tabuleiro da Corrida dos Gatinhos">`,
    '<title>Corrida dos Gatinhos</title>',
    `<rect x="1" y="1" width="${BOARD.width - 2}" height="${BOARD.height - 2}" rx="${BOARD.corner}" fill="${PALETTE.card}" stroke="${PALETTE.cardEdge}" stroke-width="2"/>`,
    header(state),
    tiles,
    thread('laranja'),
    thread('preto'),
    rosettes,
    kittenLayer(state),
    homePanel(state),
    footer(state),
    '</svg>',
  ].join('');
}
