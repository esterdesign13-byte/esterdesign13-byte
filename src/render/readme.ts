import type { GameState } from '../domain/types';
import { renderGameSection, type GameSectionOptions } from './readme-blocks';

export const GAME_MARKER = '{{JOGO}}';

export function renderReadme(base: string, state: GameState, options: GameSectionOptions): string {
  if (!base.includes(GAME_MARKER)) {
    throw new Error(`o template precisa conter o marcador ${GAME_MARKER}`);
  }
  return base.replace(GAME_MARKER, renderGameSection(state, options));
}
