import { describe, expect, it } from 'vitest';
import { ASCENSION_POSITION, PIECES_PER_TEAM } from '../src/domain/constants';
import { rollDice } from '../src/domain/dice';
import {
  applyMove,
  ascendedCount,
  legalMoves,
  planMove,
  resolveTurn,
} from '../src/domain/engine';
import { diceSequence, FIXED_NOW, makeState } from './helpers';

const context = { player: 'tester', issue: 1, at: FIXED_NOW, random: diceSequence([3]) };

describe('dados e turnos', () => {
  it('T09 sorteia de 0 a 4 com quatro dados binários', () => {
    for (const value of [0, 1, 2, 3, 4]) {
      expect(rollDice(diceSequence([value]))).toBe(value);
    }
  });

  it('T10 passa o turno quando o dado é 0', () => {
    const state = makeState({ laranja: [3, 0, 0, 0, 0, 0, 0], dice: 0 });
    expect(legalMoves(state)).toHaveLength(0);

    resolveTurn(state, FIXED_NOW, diceSequence([0, 4]));
    expect(state.currentTeam).toBe('preto');
    expect(state.dice).toBe(4);
  });

  it('T11 passa o turno quando o time não tem jogada legal', () => {
    const state = makeState({ laranja: Array.from({ length: 7 }, () => 14), dice: 2 });
    expect(legalMoves(state)).toHaveLength(0);

    resolveTurn(state, FIXED_NOW, diceSequence([2, 1]));
    expect(state.currentTeam).toBe('preto');
    expect(state.dice).toBe(1);
    expect(state.events.at(-1)?.text).toContain('não tinha jogada');
  });

  it('T12 ascende a peça que chega à posição 15', () => {
    const state = makeState({ laranja: [14, 0, 0, 0, 0, 0, 0], dice: 1 });
    const move = planMove(state, 'laranja', 14, 1);

    expect(move?.to).toBe(ASCENSION_POSITION);
    const result = applyMove(state, move!, context);
    expect(ascendedCount(result.state, 'laranja')).toBe(1);
  });

  it('T13 recusa movimento que ultrapassa a casa 14', () => {
    const state = makeState({ laranja: [14, 0, 0, 0, 0, 0, 0], dice: 2 });
    expect(planMove(state, 'laranja', 14, 2)).toBeNull();
  });

  it('T14 avança exatamente o número sorteado', () => {
    const state = makeState({ laranja: [3, 0, 0, 0, 0, 0, 0], dice: 3 });
    const move = planMove(state, 'laranja', 3, 3);
    expect(move?.to).toBe(6);
  });

  it('T15 coloca peça nova na casa igual ao dado', () => {
    const state = makeState({ laranja: [0, 0, 0, 0, 0, 0, 0], dice: 4 });
    const move = planMove(state, 'laranja', 0, 4);
    expect(move?.to).toBe(4);
  });
});

describe('captura e roseta', () => {
  it('T16 devolve a peça capturada para a posição 0', () => {
    const state = makeState({ laranja: [4, 0, 0, 0, 0, 0, 0], preto: [12, 0, 0, 0, 0, 0, 0], dice: 1 });
    const move = planMove(state, 'laranja', 4, 1);

    expect(move?.captures).toHaveLength(1);
    const result = applyMove(state, move!, context);
    expect(result.state.teams.laranja.pieces[0]).toBe(5);
    expect(result.state.teams.preto.pieces[0]).toBe(0);
  });

  it('T17 captura todas as peças adversárias da casa', () => {
    const state = makeState({
      laranja: [4, 0, 0, 0, 0, 0, 0],
      preto: [12, 12, 12, 0, 0, 0, 0],
      dice: 1,
    });
    const move = planMove(state, 'laranja', 4, 1);

    expect(move?.captures).toHaveLength(3);
    const result = applyMove(state, move!, context);
    expect(result.state.teams.preto.pieces.slice(0, 3)).toEqual([0, 0, 0]);
  });

  it('T18 empilha peças do próprio time sem capturar', () => {
    const state = makeState({ laranja: [2, 3, 0, 0, 0, 0, 0], dice: 1 });
    const move = planMove(state, 'laranja', 2, 1);

    expect(move?.to).toBe(3);
    expect(move?.captures).toHaveLength(0);
  });

  it('T19 não captura em casa privada', () => {
    const state = makeState({ laranja: [3, 0, 0, 0, 0, 0, 0], preto: [1, 0, 0, 0, 0, 0, 0], dice: 1 });
    const move = planMove(state, 'laranja', 3, 1);

    expect(move?.to).toBe(4);
    expect(move?.captures).toHaveLength(0);
  });

  it('T20 ricocheteia na roseta 8 protegida', () => {
    const state = makeState({ laranja: [8, 0, 0, 0, 0, 0, 0], preto: [8, 0, 0, 0, 0, 0, 0], dice: 1 });
    const move = planMove(state, 'laranja', 8, 1);

    expect(move?.to).toBe(10);
    expect(move?.bounced).toBe(true);
    expect(move?.captures).toHaveLength(0);
    expect(state.teams.preto.pieces[0]).toBe(8);
  });

  it('T21 nunca produz destino acima da posição 15', () => {
    for (let dice = 0; dice <= 4; dice += 1) {
      for (let position = 0; position <= 14; position += 1) {
        const state = makeState({
          laranja: [position, 0, 0, 0, 0, 0, 0],
          preto: [8, 0, 0, 0, 0, 0, 0],
          dice,
        });
        const move = planMove(state, 'laranja', position, dice);
        if (move) {
          expect(move.to).toBeLessThanOrEqual(ASCENSION_POSITION);
          expect(move.to).toBeGreaterThan(position);
        }
      }
    }
  });

  it('T22 mantém o turno ao cair na roseta 4', () => {
    const state = makeState({ laranja: [3, 0, 0, 0, 0, 0, 0], dice: 1 });
    const move = legalMoves(state)[0];
    const result = applyMove(state, move, { ...context, random: diceSequence([2]) });

    expect(result.state.currentTeam).toBe('laranja');
    expect(result.state.dice).toBe(2);
  });

  it('T23 mantém o turno ao cair na roseta 8', () => {
    const state = makeState({ laranja: [7, 0, 0, 0, 0, 0, 0], dice: 1 });
    const move = legalMoves(state)[0];
    const result = applyMove(state, move, { ...context, random: diceSequence([4]) });

    expect(result.state.currentTeam).toBe('laranja');
    expect(result.state.dice).toBe(4);
  });

  it('T24 mantém o turno ao cair na roseta 14', () => {
    const state = makeState({ laranja: [13, 0, 0, 0, 0, 0, 0], dice: 1 });
    const move = legalMoves(state)[0];
    const result = applyMove(state, move, { ...context, random: diceSequence([1]) });

    expect(result.state.currentTeam).toBe('laranja');
  });

  it('T25 passa o turno em jogada comum', () => {
    const state = makeState({ laranja: [5, 0, 0, 0, 0, 0, 0], dice: 2 });
    const move = legalMoves(state)[0];
    const result = applyMove(state, move, { ...context, random: diceSequence([3]) });

    expect(result.state.currentTeam).toBe('preto');
    expect(result.state.dice).toBe(3);
  });
});

describe('vitória e ciclo de partida', () => {
  const winningState = () =>
    makeState({
      laranja: [15, 15, 15, 15, 15, 15, 14],
      preto: [3, 0, 0, 0, 0, 0, 0],
      dice: 1,
      players: { alice: 'laranja', bob: 'preto' },
      turn: 20,
    });

  it('T26 encerra a partida com o time que ascendeu sete peças', () => {
    const state = winningState();
    const move = legalMoves(state)[0];
    const result = applyMove(state, move, context);

    expect(result.winner).toBe('laranja');
    expect(ascendedCount(state, 'laranja')).toBe(PIECES_PER_TEAM - 1);
  });

  it('T27 arquiva vencedor e número de jogadas', () => {
    const state = winningState();
    const move = legalMoves(state)[0];
    const result = applyMove(state, move, context);

    expect(result.state.archive).toHaveLength(1);
    expect(result.state.archive[0].winner).toBe('laranja');
    expect(result.state.archive[0].gameNumber).toBe(1);
    expect(result.state.archive[0].turns).toBe(21);
  });

  it('T28 começa a partida seguinte automaticamente', () => {
    const state = winningState();
    const move = legalMoves(state)[0];
    const result = applyMove(state, move, context);

    expect(result.state.gameNumber).toBe(2);
    expect(result.state.turn).toBe(0);
    expect(result.state.teams.laranja.pieces.every((position) => position === 0)).toBe(true);
    expect(result.state.teams.preto.pieces.every((position) => position === 0)).toBe(true);
  });

  it('T29 acumula vitórias no histórico', () => {
    const state = winningState();
    const first = applyMove(state, legalMoves(state)[0], context);
    const archive = [...first.state.archive];

    expect(archive.filter((game) => game.winner === 'laranja')).toHaveLength(1);
    expect(archive.filter((game) => game.winner === 'preto')).toHaveLength(0);
  });
});
