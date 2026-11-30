const API_ROOT = 'https://api.github.com';

export interface GithubConfig {
  token: string;
  repository: string;
}

export type Reaction = 'rocket' | 'confused' | 'eyes';

function headers(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'corrida-dos-gatinhos',
  };
}

async function call(config: GithubConfig, path: string, body: unknown): Promise<Response> {
  return fetch(`${API_ROOT}/repos/${config.repository}${path}`, {
    method: 'POST',
    headers: headers(config.token),
    body: JSON.stringify(body),
  });
}

export async function commentOnIssue(config: GithubConfig, issue: number, body: string): Promise<boolean> {
  const response = await call(config, `/issues/${issue}/comments`, { body });
  return response.ok;
}

export async function reactToIssue(config: GithubConfig, issue: number, reaction: Reaction): Promise<boolean> {
  const response = await call(config, `/issues/${issue}/reactions`, { content: reaction });
  return response.ok;
}

export function configFromEnv(env: NodeJS.ProcessEnv): GithubConfig | null {
  const token = env.GITHUB_TOKEN;
  const repository = env.GITHUB_REPOSITORY;
  if (!token || !repository) {
    return null;
  }
  return { token, repository };
}
