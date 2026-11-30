import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { legalMoves } from '../src/domain/engine';
import { renderBoardSvg } from '../src/render/board-svg';
import { renderGameSection } from '../src/render/readme-blocks';
import { renderReadme } from '../src/render/readme';
import { makeState } from './helpers';

const count = (haystack: string, needle: string): number => haystack.split(needle).length - 1;

const template = readFileSync('templates/readme.base.md', 'utf8');

const state = makeState({
  laranja: [5, 0, 0, 0, 0, 0, 0],
  preto: [12, 0, 0, 0, 0, 0, 0],
  dice: 2,
  players: { alice: 'laranja', bob: 'preto' },
  turn: 4,
});

const options = { repository: 'esterdesign13-byte/esterdesign13-byte', boardFileName: 'board.g1-t4.svg' };

describe('renderização', () => {
  it('T38 desenha as 20 casas e os 14 gatinhos', () => {
    const svg = renderBoardSvg(state);
    expect(count(svg, 'rx="10"')).toBe(20);
    expect(count(svg, 'rx="15" ry="13.4"')).toBe(14);
  });

  it('T39 desenha um gatinho por peça, inclusive empilhada', () => {
    const stacked = makeState({ laranja: [5, 5, 5, 5, 5, 5, 5] });
    const spread = makeState({ laranja: [1, 2, 3, 4, 5, 6, 7] });

    expect(count(renderBoardSvg(stacked), 'rx="15" ry="13.4"')).toBe(14);
    expect(count(renderBoardSvg(spread), 'rx="15" ry="13.4"')).toBe(14);
  });

  it('T40 marca as seis rosetas com a pata', () => {
    const svg = renderBoardSvg(state);
    expect(count(svg, 'cx="12" cy="15.4"')).toBe(7);
  });

  it('T41 gera uma opção de jogada por movimento legal', () => {
    const section = renderGameSection(state, options);
    expect(count(section, '[jogar](')).toBe(legalMoves(state).length);
    expect(section).toContain('https://github.com/esterdesign13-byte/esterdesign13-byte/issues/new?');
    expect(section).toContain('title=gato-2%40');
  });

  it('T42 mostra o dado e o time da vez', () => {
    const section = renderGameSection(state, options);
    expect(section).toContain('É a vez dos Laranjinhas — dado 2');
    expect(section).toContain('Partida #1');
  });

  it('T43 lista os jogadores de cada time', () => {
    const section = renderGameSection(state, options);
    expect(section).toContain('alice');
    expect(section).toContain('bob');
    expect(section).toContain('github.com/alice.png');
  });

  it('T44 mantém os dados do currículo no README', () => {
    const readme = renderReadme(template, state, options);
    expect(readme).toContain('Ester da Silva Freitas');
    expect(readme).toContain('ester.silvafreitas.adm@gmail.com');
    expect(readme).toContain('linkedin.com/in/esterfreitasadm');
    expect(readme).toContain('(61) 99966-5455');
    expect(readme).toContain('Tivolly');
    expect(readme).toContain('CBTU');
  });

  it('T45 não inventa datas de experiência', () => {
    expect(template).not.toMatch(/\b(19|20)\d{2}\b/);
  });

  it('T46 substitui o marcador do jogo no template', () => {
    const readme = renderReadme(template, state, options);
    expect(readme).not.toContain('{{JOGO}}');
    expect(readme).toContain('Corrida dos Gatinhos');
    expect(readme).toContain('board.g1-t4.svg');
  });
});
