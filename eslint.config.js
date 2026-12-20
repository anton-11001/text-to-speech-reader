const { defineConfig, globalIgnores } = require('eslint/config');
const prettierConfig = require('eslint-config-prettier/flat');
const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');
const tseslint = require('typescript-eslint');

const typescriptFiles = ['**/*.{ts,tsx}'];
const expoConfigWithoutNativeResolver = expoConfig.map((config) => {
  const resolver = config.settings?.['import/resolver'];
  if (!resolver || typeof resolver !== 'object') {
    return config;
  }

  return {
    ...config,
    settings: {
      ...config.settings,
      'import/resolver': {
        node: resolver.node,
      },
    },
  };
});
const typedConfigs = [
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
].map((config) => ({ ...config, files: typescriptFiles }));

module.exports = defineConfig([
  globalIgnores(['.expo/**', 'android/**', 'coverage/**', 'dist/**', 'ios/**', 'node_modules/**']),
  expoConfigWithoutNativeResolver,
  ...typedConfigs,
  {
    files: typescriptFiles,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
    },
    settings: {
      'import/resolver': {
        node: {
          extensions: ['.js', '.jsx', '.ts', '.tsx', '.cjs', '.mjs'],
        },
      },
    },
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'inline-type-imports', prefer: 'type-imports' },
      ],
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/only-throw-error': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': 'allow-with-description', minimumDescriptionLength: 10 },
      ],
      'import/namespace': 'off',
      'import/no-unresolved': ['error', { ignore: ['^@/', '^@expo/', '^expo-router/'] }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/components/ui/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@expo/ui',
              message: 'Import the app-owned UI contract from @/components/ui instead.',
            },
          ],
          patterns: [
            {
              group: ['@expo/ui/*'],
              message: 'Platform-specific Expo UI imports belong in src/components/ui adapters.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/app/**/*.{ts,tsx}', 'src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@/storage/**',
                '**/storage/**',
                '@expo/ui',
                '@expo/ui/*',
                'modules/**',
                '**/modules/**',
              ],
              message: 'Routes and features access storage/native capabilities through services.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/domain/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@/app/**',
                '@/components/**',
                '@/features/**',
                '@/services/**',
                '@/storage/**',
                '@expo/ui',
                '@expo/ui/*',
                'modules/**',
                '**/modules/**',
              ],
              message: 'Domain code must remain platform-free and dependency-free.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['*.{js,cjs,mjs}', 'tests/**/*.{js,cjs,mjs}'],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
    },
  },
  {
    files: ['**/*.web.tsx'],
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
    },
  },
  {
    files: ['**/*.{js,cjs,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  prettierConfig,
]);
