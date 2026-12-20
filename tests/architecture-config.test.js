const path = require('node:path');

const { ESLint } = require('eslint');

describe('architecture lint rules', () => {
  it('rejects storage imports from a route', async () => {
    const projectRoot = path.resolve(__dirname, '..');
    const eslint = new ESLint({ cwd: projectRoot });
    const routePath = path.join(projectRoot, 'src', 'app', 'index.tsx');
    const [result] = await eslint.lintText(
      "import '@/storage/database';\nexport default function Route() { return null; }\n",
      { filePath: routePath }
    );

    expect(result.messages).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleId: 'import/no-restricted-paths',
          severity: 2,
        }),
      ])
    );
  });
});
