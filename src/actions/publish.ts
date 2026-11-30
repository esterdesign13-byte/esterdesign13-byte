import { join } from 'node:path';
import { BOARD_FILE_PATTERN, DEFAULT_REPOSITORY } from '../domain/constants';
import { createInitialState } from '../domain/engine';
import { parseState, serializeState } from '../domain/state';
import { renderBoardSvg } from '../render/board-svg';
import { renderReadme } from '../render/readme';
import { exists, readText, writeText } from '../infra/files';
import { PATHS } from '../infra/paths';
import type { GameState } from '../domain/types';

export interface PublishResult {
  boardFileName: string;
  boardPath: string;
  readmePath: string;
}

export async function publish(state: GameState, repository = DEFAULT_REPOSITORY): Promise<PublishResult> {
  const boardFileName = BOARD_FILE_PATTERN(state.gameNumber, state.turn);
  const boardPath = join(PATHS.currentDir, boardFileName);

  await writeText(boardPath, renderBoardSvg(state));
  await writeText(PATHS.state, serializeState(state));

  const template = await readText(PATHS.template);
  const readme = renderReadme(template, state, { repository, boardFileName });
  await writeText(PATHS.readme, readme);

  return { boardFileName, boardPath, readmePath: PATHS.readme };
}

export async function loadOrCreateState(now: string): Promise<GameState> {
  if (await exists(PATHS.state)) {
    return parseState(await readText(PATHS.state));
  }
  return createInitialState(now);
}
