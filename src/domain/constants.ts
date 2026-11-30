import type { TeamId } from './types';

export const STATE_VERSION = 1;

export const PIECES_PER_TEAM = 7;
export const TRACK_LENGTH = 14;
export const ASCENSION_POSITION = 15;
export const FIRST_TILE = 1;

export const DICE_COUNT = 4;
export const DICE_BINARY_THRESHOLD = 0.5;

export const ROSETTE_TILES: readonly number[] = [4, 8, 14];
export const PROTECTED_ROSETTE_TILE = 8;

export const TEAMS: readonly TeamId[] = ['laranja', 'preto'];
export const FIRST_TEAM: TeamId = 'laranja';

export const TEAM_LABEL: Record<TeamId, string> = {
  laranja: 'Laranjinhas',
  preto: 'Pretinhos',
};

export const TEAM_PIECE_LABEL: Record<TeamId, string> = {
  laranja: 'gatinho laranja',
  preto: 'gatinho preto',
};

export const MAX_EVENTS_IN_STATE = 60;
export const MAX_ARCHIVED_GAMES = 30;
export const MAX_EVENTS_IN_README = 12;
export const MAX_ARCHIVED_GAMES_IN_README = 6;
export const MAX_AUTO_PASSES = 8;

export const ISSUE_TITLE_PREFIX = 'gato';
export const ISSUE_COMMAND_PATTERN = /^gato-([0-4])@(\d{1,2})$/;
export const ISSUE_BODY = 'Clique em "Create" para enviar esta jogada. Não precisa editar nada.';
export const DEFAULT_REPOSITORY = 'esterdesign13-byte/esterdesign13-byte';
export const DEFAULT_BRANCH = 'main';
export const ISSUE_COMMAND_TEMPLATE = (dice: number, from: number) => `${ISSUE_TITLE_PREFIX}-${dice}@${from}`;

export const TIME_ZONE = 'America/Sao_Paulo';
export const LOCALE = 'pt-BR';

export const BOARD_FILE_PATTERN = (gameNumber: number, turn: number) => `board.g${gameNumber}-t${turn}.svg`;
