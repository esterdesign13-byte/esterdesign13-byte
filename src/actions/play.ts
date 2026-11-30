import { DEFAULT_REPOSITORY, TEAM_LABEL } from '../domain/constants';
import { parseState } from '../domain/state';
import { submitMove } from '../domain/turn';
import type { SubmissionResult } from '../domain/turn';
import type { GameState } from '../domain/types';
import { readText } from '../infra/files';
import { commentOnIssue, configFromEnv, reactToIssue } from '../infra/github';
import { PATHS } from '../infra/paths';
import { publish } from './publish';

interface IssueContext {
  number: number;
  title: string;
  user: string;
}

function readIssueContext(): IssueContext {
  const number = Number(process.env.ISSUE_NUMBER);
  const title = process.env.ISSUE_TITLE;
  const user = process.env.ISSUE_USER;

  if (!Number.isInteger(number) || !title || !user) {
    throw new Error('faltam ISSUE_NUMBER, ISSUE_TITLE ou ISSUE_USER no ambiente');
  }

  return { number, title, user };
}

function acceptedComment(result: SubmissionResult, repository: string): string {
  const lines = [`**Jogada aceita.**`, '', result.event?.text ?? result.message, ''];

  if (result.joined) {
    lines.push(`Você entrou no time **${TEAM_LABEL[result.joined]}**.`, '');
  }
  if (result.winner) {
    lines.push(`**${TEAM_LABEL[result.winner]} venceu a partida.** Uma nova partida já começou.`, '');
  }

  lines.push(`Dado atual: **${result.state.dice}** · vez dos **${TEAM_LABEL[result.state.currentTeam]}**.`);
  lines.push('', `[Ver o README](https://github.com/${repository})`);
  return lines.join('\n');
}

async function main(): Promise<void> {
  const issue = readIssueContext();
  const repository = process.env.GITHUB_REPOSITORY ?? DEFAULT_REPOSITORY;
  const config = configFromEnv(process.env);
  const state: GameState = parseState(await readText(PATHS.state));

  const result = submitMove(state, {
    title: issue.title,
    player: issue.user,
    issue: issue.number,
    at: new Date().toISOString(),
  });

  if (!result.accepted) {
    console.log(`recusada: ${result.code} — ${result.message}`);
    if (config) {
      await commentOnIssue(config, issue.number, `**Jogada não aplicada.**\n\n${result.message}`);
      await reactToIssue(config, issue.number, 'confused');
    }
    return;
  }

  const published = await publish(result.state, repository);
  console.log(`aceita: ${result.code} — tabuleiro ${published.boardFileName}`);

  if (config) {
    await reactToIssue(config, issue.number, 'rocket');
    await commentOnIssue(config, issue.number, acceptedComment(result, repository));
  }
}

await main();
