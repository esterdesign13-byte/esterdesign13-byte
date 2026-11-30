import { describe, expect, it } from 'vitest';
import {
  ALL_CELLS,
  CELL_KIND,
  CORRIDOR_CELLS,
  TRACKS,
  cellOf,
  isRosetteTile,
  privateCells,
  rosetteCells,
  tileOf,
} from '../src/domain/board';

describe('tabuleiro', () => {
  it('T01 tem exatamente 20 casas distintas', () => {
    expect(ALL_CELLS).toHaveLength(20);
    expect(new Set(ALL_CELLS).size).toBe(20);
  });

  it('T02 dá 14 casas de percurso para cada time', () => {
    expect(TRACKS.laranja).toHaveLength(14);
    expect(TRACKS.preto).toHaveLength(14);
  });

  it('T03 compartilha exatamente 8 casas entre os times', () => {
    const shared = TRACKS.laranja.filter((cell) => TRACKS.preto.includes(cell));
    expect(shared).toHaveLength(8);
    expect([...shared].sort()).toEqual([...CORRIDOR_CELLS].sort());
  });

  it('T04 dá 6 casas privadas por time, fora do percurso adversário', () => {
    const laranjaPrivate = privateCells('laranja');
    const pretoPrivate = privateCells('preto');

    expect(laranjaPrivate).toHaveLength(6);
    expect(pretoPrivate).toHaveLength(6);
    for (const cell of laranjaPrivate) {
      expect(TRACKS.preto).not.toContain(cell);
    }
    for (const cell of pretoPrivate) {
      expect(TRACKS.laranja).not.toContain(cell);
    }
  });

  it('T05 coloca as rosetas nas casas 4, 8 e 14 de cada time', () => {
    expect(isRosetteTile(4)).toBe(true);
    expect(isRosetteTile(8)).toBe(true);
    expect(isRosetteTile(14)).toBe(true);
    expect(isRosetteTile(5)).toBe(false);
    expect(rosetteCells()).toHaveLength(6);
    for (const cell of rosetteCells()) {
      const laranjaTile = tileOf('laranja', cell);
      const pretoTile = tileOf('preto', cell);
      const isRosette = [laranjaTile, pretoTile].some((tile) => tile !== null && isRosetteTile(tile));
      expect(isRosette).toBe(true);
    }
  });

  it('T06 cruza as casas 8 de cada time com a casa 9 do outro', () => {
    for (let tile = 5; tile <= 12; tile += 1) {
      expect(cellOf('laranja', tile)).toBe(cellOf('preto', 17 - tile));
    }
    expect(cellOf('laranja', 8)).toBe(cellOf('preto', 9));
    expect(cellOf('preto', 8)).toBe(cellOf('laranja', 9));
  });

  it('T07 permite que os dois times alcancem todo o corredor', () => {
    for (const cell of CORRIDOR_CELLS) {
      expect(tileOf('laranja', cell)).not.toBeNull();
      expect(tileOf('preto', cell)).not.toBeNull();
    }
  });

  it('T08 mantém casas privadas fora do percurso do outro time', () => {
    for (const cell of ALL_CELLS) {
      if (CELL_KIND[cell] === 'laranja') {
        expect(TRACKS.preto).not.toContain(cell);
      }
      if (CELL_KIND[cell] === 'preto') {
        expect(TRACKS.laranja).not.toContain(cell);
      }
    }
  });
});
