import { DEFAULT_REPOSITORY } from '../domain/constants';
import { publish, loadOrCreateState } from './publish';

async function main(): Promise<void> {
  const now = new Date().toISOString();
  const state = await loadOrCreateState(now);
  const result = await publish(state, process.env.GITHUB_REPOSITORY ?? DEFAULT_REPOSITORY);

  console.log(`tabuleiro: ${result.boardFileName}`);
  console.log(`readme: ${result.readmePath}`);
  console.log(`partida ${state.gameNumber}, jogada ${state.turn}, vez dos ${state.currentTeam}, dado ${state.dice}`);
}

await main();
