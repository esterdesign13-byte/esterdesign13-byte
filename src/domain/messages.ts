import { TEAM_LABEL, TEAM_PIECE_LABEL } from './constants';
import type { GameEvent, TeamId } from './types';

interface MoveDescription {
  team: TeamId;
  player: string;
  dice: number;
  from: number;
  to: number;
  captured: number;
  bounced: boolean;
  rosette: boolean;
  ascended: boolean;
}

export function describeMove(input: MoveDescription): string {
  const actor = `${input.player} moveu um ${TEAM_PIECE_LABEL[input.team]}`;
  const roll = `(dado ${input.dice})`;
  const parts: string[] = [];

  if (input.from === 0) {
    parts.push(`${actor} para a casa ${input.to} ${roll}`);
  } else if (input.ascended) {
    parts.push(`${actor} da casa ${input.from} e o gatinho ascendeu ${roll}`);
  } else {
    parts.push(`${actor} da casa ${input.from} para a casa ${input.to} ${roll}`);
  }

  if (input.captured === 1) {
    parts.push('e capturou 1 gatinho adversário');
  }
  if (input.captured > 1) {
    parts.push(`e capturou ${input.captured} gatinhos adversários`);
  }
  if (input.bounced) {
    parts.push('e ricocheteou na roseta protegida');
  }
  if (input.rosette) {
    parts.push('e ganhou um turno extra na roseta');
  }

  return `${parts.join(' ')}.`;
}

export function describePass(team: TeamId, dice: number): string {
  return `${TEAM_LABEL[team]} tirou ${dice} e não tinha jogada possível. O turno passou.`;
}

export function describeStart(gameNumber: number): string {
  return `Partida ${gameNumber} começou. Os Laranjinhas abrem o jogo.`;
}

export function describeWin(team: TeamId, gameNumber: number): string {
  return `${TEAM_LABEL[team]} ascendeu todos os gatinhos e venceu a partida ${gameNumber}.`;
}

export function describeJoin(player: string, team: TeamId): string {
  return `${player} entrou no time ${TEAM_LABEL[team]}.`;
}

export function event(team: TeamId, text: string, at: string, turn: number): GameEvent {
  return { team, text, at, turn };
}
