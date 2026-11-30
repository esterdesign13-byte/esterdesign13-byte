import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const PATHS = {
  root: ROOT,
  state: join(ROOT, 'games', 'current', 'state.json'),
  currentDir: join(ROOT, 'games', 'current'),
  historyDir: join(ROOT, 'games', 'history'),
  template: join(ROOT, 'templates', 'readme.base.md'),
  readme: join(ROOT, 'README.md'),
};
