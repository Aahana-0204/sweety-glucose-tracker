const js = require('@eslint/js');
const globals = require('globals');
const hooks = require('eslint-plugin-react-hooks');
module.exports = [
  {
    ignores: [
      'node_modules/**',
      '**/dist/**',
      '.local/**',
      'coverage/**',
      'test-results/**',
      'playwright-report/**',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.js', '**/*.jsx'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: { ...globals.node },
    },
    rules: {
      'no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['client/**/*.js', 'client/**/*.jsx'],
    languageOptions: {
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'no-unused-vars': [
        'error',
        { varsIgnorePattern: '^[_A-Z]', argsIgnorePattern: '^[_A-Z]' },
      ],
    },
  },
  {
    files: ['server/tests/**/*.js'],
    languageOptions: { globals: globals.jest },
  },
  {
    files: ['e2e/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
];
