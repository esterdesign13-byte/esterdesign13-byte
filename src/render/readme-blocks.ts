import {
  DEFAULT_BRANCH,
  DEFAULT_REPOSITORY,
  ISSUE_BODY,
  ISSUE_COMMAND_TEMPLATE,
  MAX_ARCHIVED_GAMES_IN_README,
  MAX_EVENTS_IN_README,
  PIECES_PER_TEAM,
  TEAM_LABEL,
} from '../domain/constants';
import { ascendedCount, legalMoves } from '../domain/engine';
import type { ArchivedGame, GameEvent, GameState, Move, TeamId } from '../domain/types';
import { formatDuration, formatTimestamp, plural } from './format';

export interface GameSectionOptions {
  repository?: string;
  boardFileName: string;
  branch?: string;
}

const BOARD_FILE_PATH = 'games/current';

export function boardImageUrl(options: GameSectionOptions): string {
  const repository = options.repository ?? DEFAULT_REPOSITORY;
  const branch = options.branch ?? DEFAULT_BRANCH;
  return `https://raw.githubusercontent.com/${repository}/${branch}/${BOARD_FILE_PATH}/${options.boardFileName}`;
}

export function issueUrl(
  state: GameState,
  move: Move,
  repository = DEFAULT_REPOSITORY,
): string {
  const title = ISSUE_COMMAND_TEMPLATE(state.dice, move.from);
  const params = new URLSearchParams({ title, body: ISSUE_BODY });
  return `https://github.com/${repository}/issues/new?${params.toString()}`;
}

function moveLabel(move: Move): string {
  const notes: string[] = [];
  if (move.captures.length > 0) {
    notes.push('captura');
  }
  if (move.bounced) {
    notes.push('ricochete');
  }
  const suffix = notes.length > 0 ? ` (${notes.join(', ')})` : '';
  if (move.from === 0) {
    return `Colocar um gatinho novo na casa ${move.to}${suffix}`;
  }
  return `Mover o gatinho da casa ${move.from} para a casa ${move.to}${suffix}`;
}

function choicesTable(state: GameState, repository: string): string {
  const moves = legalMoves(state);
  if (moves.length === 0) {
    return '_Nenhuma jogada disponível com este dado. O turno passa automaticamente._';
  }

  const rows = moves.map((move) => `| ${moveLabel(move)} | [jogar](${issueUrl(state, move, repository)}) |`);
  return ['| Jogada | Enviar |', '| :--- | :---: |', ...rows].join('\n');
}

function playersOfTeam(state: GameState, team: TeamId): string[] {
  return Object.entries(state.players)
    .filter(([, playerTeam]) => playerTeam === team)
    .map(([login]) => login)
    .sort((left, right) => left.localeCompare(right));
}

function playerBadge(login: string): string {
  return `<a href="https://github.com/${login}"><img src="https://github.com/${login}.png?size=24" width="24" height="24" alt=""> ${login}</a>`;
}

function teamsTable(state: GameState): string {
  const orange = playersOfTeam(state, 'laranja');
  const black = playersOfTeam(state, 'preto');
  const orangeList = orange.length > 0 ? orange.map((login) => playerBadge(login)).join('<br>') : 'ninguém ainda';
  const blackList = black.length > 0 ? black.map((login) => playerBadge(login)).join('<br>') : 'ninguém ainda';

  return [
    '<table>',
    '  <tr>',
    '    <th>Laranjinhas</th>',
    '    <th>Pretinhos</th>',
    '  </tr>',
    '  <tr>',
    `    <td>${orange.length} ${plural(orange.length, 'jogador', 'jogadores')} · ${ascendedCount(state, 'laranja')} de ${PIECES_PER_TEAM} ascenderam</td>`,
    `    <td>${black.length} ${plural(black.length, 'jogador', 'jogadores')} · ${ascendedCount(state, 'preto')} de ${PIECES_PER_TEAM} ascenderam</td>`,
    '  </tr>',
    '  <tr>',
    `    <td>${orangeList}</td>`,
    `    <td>${blackList}</td>`,
    '  </tr>',
    '</table>',
  ].join('\n');
}

function eventLine(event: GameEvent): string {
  const team = TEAM_LABEL[event.team];
  const issue = event.issue ? `[#${event.issue}](https://github.com/${DEFAULT_REPOSITORY}/issues/${event.issue})` : '—';
  return `| ${formatTimestamp(event.at)} | ${event.turn || '—'} | ${team} | ${event.text} | ${issue} |`;
}

function logTable(state: GameState): string {
  const events = [...state.events].reverse().slice(0, MAX_EVENTS_IN_README);
  if (events.length === 0) {
    return '_Nenhuma jogada registrada ainda._';
  }
  return [
    '| Quando | Jogada | Time | O que aconteceu | Issue |',
    '| :--- | :---: | :--- | :--- | :---: |',
    ...events.map((event) => eventLine(event)),
  ].join('\n');
}

function historyRow(game: ArchivedGame): string {
  const mvp = game.mvp ? `@${game.mvp}` : '—';
  return `| #${game.gameNumber} | ${TEAM_LABEL[game.winner]} | ${game.turns} | ${formatDuration(game.startedAt, game.endedAt)} | ${mvp} |`;
}

function historyTable(state: GameState): string {
  const games = [...state.archive].reverse().slice(0, MAX_ARCHIVED_GAMES_IN_README);
  if (games.length === 0) {
    return '_Nenhuma partida encerrada ainda. A primeira está acontecendo agora._';
  }
  return [
    '| Partida | Vencedor | Jogadas | Duração | Destaque |',
    '| :---: | :--- | :---: | :--- | :--- |',
    ...games.map(historyRow),
  ].join('\n');
}

function score(state: GameState): { orange: number; black: number } {
  return {
    orange: state.archive.filter((game) => game.winner === 'laranja').length,
    black: state.archive.filter((game) => game.winner === 'preto').length,
  };
}

function rules(state: GameState): string {
  return [
    '<details>',
    '<summary><b>Como jogar</b></summary>',
    '',
    `Cada time tem ${PIECES_PER_TEAM} gatinhos. O dado é rolado sozinho a cada turno e vale de 0 a 4.`,
    '',
    '1. Escolha uma das jogadas da tabela acima. O link abre uma issue já preenchida: basta clicar em **Create**.',
    '2. Cada jogada leva alguns segundos para ser processada pela GitHub Action. O tabuleiro e este README se atualizam sozinhos.',
    '3. As casas do corredor central são compartilhadas: se um gatinho cair na casa de um gatinho adversário, ele captura.',
    '4. A casa 8 do percurso é protegida: ninguém captura um gatinho parado nela, e quem tenta ricocheteia para a casa seguinte.',
    '5. Cair nas rosetas 4, 8 e 14 dá um turno extra.',
    '6. Quem tiver todos os gatinhos ascendidos primeiro vence. Depois da vitória, uma partida nova começa sozinha.',
    '7. Quem joga pela primeira vez entra no time da vez e fica nele até o fim da partida.',
    '',
    `Dado atual: **${state.dice}**. Vez dos **${TEAM_LABEL[state.currentTeam]}**.`,
    '',
    '</details>',
  ].join('\n');
}

export function renderGameSection(state: GameState, options: GameSectionOptions): string {
  const repository = options.repository ?? DEFAULT_REPOSITORY;
  const players = Object.keys(state.players).length;
  const scoreboard = score(state);

  return [
    '<p align="center">',
    `  <img src="${boardImageUrl(options)}" alt="Tabuleiro da Corrida dos Gatinhos, partida ${state.gameNumber}" width="100%">`,
    '</p>',
    '',
    `**Partida #${state.gameNumber}** · ${players} ${plural(players, 'jogador', 'jogadores')} · ${state.turn} ${plural(state.turn, 'jogada', 'jogadas')} · Placar: Laranjinhas ${scoreboard.orange} × ${scoreboard.black} Pretinhos`,
    '',
    `#### É a vez dos ${TEAM_LABEL[state.currentTeam]} — dado ${state.dice}`,
    '',
    'Qualquer pessoa com conta no GitHub pode jogar. A primeira jogada entra você no time da vez.',
    '',
    choicesTable(state, repository),
    '',
    rules(state),
    '',
    '#### Quem está em cada time',
    '',
    teamsTable(state),
    '',
    '#### O que já aconteceu nesta partida',
    '',
    logTable(state),
    '',
    '#### Partidas anteriores',
    '',
    historyTable(state),
    '',
    '<sub>Tabuleiro gerado automaticamente pela GitHub Action a cada jogada. Os gatinhos são desenhados em SVG.</sub>',
  ].join('\n');
}
