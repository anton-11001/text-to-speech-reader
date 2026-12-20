const path = require('node:path');

const { defineConfig, globalIgnores } = require('eslint/config');
const prettierConfig = require('eslint-config-prettier/flat');
const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');
const tseslint = require('typescript-eslint');

const typescriptFiles = ['**/*.{ts,tsx}'];
const typedConfigs = [
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
].map((config) => ({ ...config, files: typescriptFiles }));

module.exports = defineConfig([
  globalIgnores(['.expo/**', 'android/**', 'coverage/**', 'dist/**', 'ios/**', 'node_modules/**']),
  expoConfig,
  ...typedConfigs,
  {
    files: typescriptFiles,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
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
      'import/no-restricted-paths': [
        'error',
        {
          basePath: path.resolve(__dirname),
          zones: [
            { target: './src/app', from: './src/storage' },
            { target: './src/app', from: './modules' },
            { target: './src/features', from: './src/storage' },
            { target: './src/features', from: './modules' },
            { target: './src/domain', from: './src/app' },
            { target: './src/domain', from: './src/components' },
            { target: './src/domain', from: './src/features' },
            { target: './src/domain', from: './src/services' },
            { target: './src/domain', from: './src/storage' },
            { target: './src/domain', from: './modules' },
            { target: './src/components/ui', from: './src/features' },
            { target: './src/components/ui', from: './src/services' },
            { target: './src/components/ui', from: './src/storage' },
            { target: './src/components/ui', from: './modules' },
            { target: './src/services/playback', from: './src/services/tts' },
          ],
        },
      ],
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
