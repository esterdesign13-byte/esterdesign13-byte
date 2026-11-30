import { ISSUE_COMMAND_PATTERN, TEAM_LABEL } from './constants';
import { applyMove, findLegalMove, legalMoves } from './engine';
import type { GameEvent, GameState, Move, TeamId } from './types';

export type RejectionCode =
  | 'TITULO_INVALIDO'
  | 'JOGADA_REPETIDA'
  | 'DADO_DIFERENTE'
  | 'TIME_ADVERSARIO'
  | 'SEM_PECA'
  | 'MOVIMENTO_ILEGAL';

export type SubmissionCode = RejectionCode | 'ACEITA';

export interface Submission {
  title: string;
  player: string;
  issue: number;
  at: string;
  random?: () => number;
}

export interface SubmissionResult {
  accepted: boolean;
  code: SubmissionCode;
  message: string;
  state: GameState;
  winner: TeamId | null;
  move: Move | null;
  joined: TeamId | null;
  event: GameEvent | null;
}

export interface ParsedCommand {
  dice: number;
  from: number;
}

export function parseIssueTitle(title: string): ParsedCommand | null {
  const match = ISSUE_COMMAND_PATTERN.exec(title.trim());
  if (!match) {
    return null;
  }
  return { dice: Number(match[1]), from: Number(match[2]) };
}

function reject(state: GameState, code: RejectionCode, message: string): SubmissionResult {
  return { accepted: false, code, message, state, winner: null, move: null, joined: null, event: null };
}

export function submitMove(state: GameState, submission: Submission): SubmissionResult {
  const command = parseIssueTitle(submission.title);
  if (!command) {
    return reject(
      state,
      'TITULO_INVALIDO',
      `O título "${submission.title}" não segue o formato gato-<dado>@<casa>.`,
    );
  }

  if (state.lastIssue === submission.issue) {
    return reject(state, 'JOGADA_REPETIDA', `A jogada da issue #${submission.issue} já foi processada.`);
  }

  if (command.dice !== state.dice) {
    return reject(
      state,
      'DADO_DIFERENTE',
      `O dado atual é ${state.dice}, mas a jogada pede ${command.dice}. Atualize a página do README e escolha de novo.`,
    );
  }

  const currentTeam = state.currentTeam;
  const playerTeam = state.players[submission.player];
  if (playerTeam && playerTeam !== currentTeam) {
    return reject(
      state,
      'TIME_ADVERSARIO',
      `${submission.player} está no time ${TEAM_LABEL[playerTeam]}, e agora é a vez dos ${TEAM_LABEL[currentTeam]}.`,
    );
  }

  const hasPiece = state.teams[currentTeam].pieces.includes(command.from);
  if (!hasPiece) {
    return reject(
      state,
      'SEM_PECA',
      `Não existe gatinho dos ${TEAM_LABEL[currentTeam]} na casa ${command.from}.`,
    );
  }

  const move = findLegalMove(state, command.from);
  if (!move) {
    const options = legalMoves(state)
      .map((legal) => legal.from)
      .join(', ');
    return reject(
      state,
      'MOVIMENTO_ILEGAL',
      `Nenhum gatinho da casa ${command.from} pode se mover com o dado ${state.dice}. Casas com jogada possível: ${options}.`,
    );
  }

  const working = structuredClone(state);
  const joined = working.players[submission.player] ? null : currentTeam;
  working.players[submission.player] = currentTeam;
  working.lastIssue = submission.issue;

  const result = applyMove(working, move, {
    player: submission.player,
    issue: submission.issue,
    at: submission.at,
    random: submission.random,
  });

  return {
    accepted: true,
    code: 'ACEITA',
    message: successMessage(result.winner, currentTeam),
    state: result.state,
    winner: result.winner,
    move,
    joined,
    event: result.event,
  };
}

function successMessage(winner: TeamId | null, team: TeamId): string {
  if (winner) {
    return `${TEAM_LABEL[team]} completou a ascensão e venceu a partida. Uma nova partida já começou.`;
  }
  return `Jogada registrada. Agora é a vez dos ${TEAM_LABEL[team === 'laranja' ? 'preto' : 'laranja']}.`;
}
