import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { blankState } from '../src/domain/state';
import { renderBoardSvg } from '../src/render/board-svg';
import { PATHS } from '../src/infra/paths';

const now = new Date().toISOString();
const state = blankState(3, now);
state.currentTeam = 'preto';
state.dice = 3;
state.turn = 14;
state.players = { 'esterdesign13-byte': 'laranja', casper: 'preto', matisse: 'preto' };
state.teams.laranja.pieces = [15, 15, 5, 5, 9, 12, 0];
state.teams.preto.pieces = [5, 5, 5, 9, 15, 13, 0];

const target = join(PATHS.currentDir, 'board.preview.svg');
await writeFile(target, renderBoardSvg(state), 'utf8');
console.log(target);
