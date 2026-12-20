const { spawnSync } = require('node:child_process');
const path = require('node:path');

describe('architecture lint rules', () => {
  it('rejects storage imports from a route', () => {
    const projectRoot = path.resolve(__dirname, '..');
    const eslintPath = path.join(projectRoot, 'node_modules', 'eslint', 'bin', 'eslint.js');
    const result = spawnSync(
      process.execPath,
      [eslintPath, '--stdin', '--stdin-filename', 'src/app/index.tsx'],
      {
        cwd: projectRoot,
        encoding: 'utf8',
        input: "import '@/storage/database';\nexport default function Route() { return null; }\n",
      }
    );

    expect(result.status).toBe(1);
    expect(`${result.stdout}${result.stderr}`).toContain('no-restricted-imports');
  });
});
