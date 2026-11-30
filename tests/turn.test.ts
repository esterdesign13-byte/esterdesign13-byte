import { describe, expect, it } from 'vitest';
import { isRosetteTile } from '../src/domain/board';
import { legalMoves } from '../src/domain/engine';
import { parseIssueTitle, submitMove } from '../src/domain/turn';
import { diceSequence, FIXED_NOW, makeState } from './helpers';

const submission = (title: string, player = 'alice', issue = 10) => ({
  title,
  player,
  issue,
  at: FIXED_NOW,
  random: diceSequence([3]),
});

describe('entrada pela issue', () => {
  it('T30 interpreta o título gato-<dado>@<casa>', () => {
    expect(parseIssueTitle('gato-2@0')).toEqual({ dice: 2, from: 0 });
    expect(parseIssueTitle('gato-4@12')).toEqual({ dice: 4, from: 12 });
    expect(parseIssueTitle(' gato-1@3 ')).toEqual({ dice: 1, from: 3 });
  });

  it('T31 recusa título fora do padrão', () => {
    expect(parseIssueTitle('move o gatinho')).toBeNull();
    expect(parseIssueTitle('gato-5@0')).toBeNull();
    expect(parseIssueTitle('gato-2@abc')).toBeNull();

    const result = submitMove(makeState({ dice: 2 }), submission('move o gatinho'));
    expect(result.accepted).toBe(false);
    expect(result.code).toBe('TITULO_INVALIDO');
  });

  it('T32 recusa jogada com dado diferente do atual', () => {
    const state = makeState({ dice: 3, laranja: [1, 0, 0, 0, 0, 0, 0] });
    const result = submitMove(state, submission('gato-2@1'));

    expect(result.accepted).toBe(false);
    expect(result.code).toBe('DADO_DIFERENTE');
  });

  it('T33 recusa origem sem peça do time da vez', () => {
    const state = makeState({ dice: 2, laranja: [0, 0, 0, 0, 0, 0, 0] });
    const result = submitMove(state, submission('gato-2@5'));

    expect(result.accepted).toBe(false);
    expect(result.code).toBe('SEM_PECA');
  });

  it('T34 coloca o jogador no time da vez na primeira jogada', () => {
    const state = makeState({ dice: 2, laranja: [1, 0, 0, 0, 0, 0, 0] });
    const result = submitMove(state, submission('gato-2@1', 'novata'));

    expect(result.accepted).toBe(true);
    expect(result.joined).toBe('laranja');
    expect(result.state.players.novata).toBe('laranja');
  });

  it('T35 recusa jogada de quem está no time adversário', () => {
    const state = makeState({
      dice: 2,
      laranja: [1, 0, 0, 0, 0, 0, 0],
      players: { alice: 'preto' },
    });
    const result = submitMove(state, submission('gato-2@1', 'alice'));

    expect(result.accepted).toBe(false);
    expect(result.code).toBe('TIME_ADVERSARIO');
  });

  it('T36 não aplica a mesma issue duas vezes', () => {
    const state = makeState({ dice: 2, laranja: [1, 0, 0, 0, 0, 0, 0] });
    const first = submitMove(state, submission('gato-2@1', 'alice', 77));

    expect(first.accepted).toBe(true);
    expect(first.state.lastIssue).toBe(77);

    const second = submitMove(first.state, submission('gato-2@1', 'alice', 77));
    expect(second.accepted).toBe(false);
    expect(second.code).toBe('JOGADA_REPETIDA');
  });

  it('T37 registra jogador, dado e movimento no log', () => {
    const state = makeState({ dice: 2, laranja: [1, 0, 0, 0, 0, 0, 0] });
    const result = submitMove(state, submission('gato-2@1', 'alice', 12));

    expect(result.accepted).toBe(true);
    expect(result.event?.player).toBe('alice');
    expect(result.event?.issue).toBe(12);
    expect(result.event?.text).toContain('da casa 1 para a casa 3');
    expect(result.event?.text).toContain('dado 2');
    expect(result.state.turn).toBe(1);
    expect(result.state.teams.laranja.pieces[0]).toBe(3);
  });

  it('T38 recusa movimento ilegal mesmo com peça na casa', () => {
    const state = makeState({ dice: 3, laranja: [14, 0, 0, 0, 0, 0, 0] });
    const result = submitMove(state, submission('gato-3@14'));

    expect(result.accepted).toBe(false);
    expect(result.code).toBe('MOVIMENTO_ILEGAL');
  });

  it('T39 mantém jogador no time mesmo depois do turno passar', () => {
    const state = makeState({ dice: 1, laranja: [3, 0, 0, 0, 0, 0, 0] });
    const result = submitMove(state, submission('gato-1@3', 'alice', 20));

    expect(result.accepted).toBe(true);
    expect(result.state.currentTeam).toBe('laranja');
    expect(result.state.players.alice).toBe('laranja');
  });

  it('T40 aceita segunda jogada do mesmo jogador no turno extra da roseta', () => {
    const state = makeState({ dice: 1, laranja: [3, 0, 0, 0, 0, 0, 0] });
    const first = submitMove(state, submission('gato-1@3', 'alice', 30));

    expect(first.state.currentTeam).toBe('laranja');
    const again = submitMove(first.state, submission(`gato-${first.state.dice}@4`, 'alice', 31));
    expect(again.accepted).toBe(true);
    expect(again.joined).toBeNull();
    expect(again.state.players.alice).toBe('laranja');
    expect(again.state.turn).toBe(2);
  });
});
