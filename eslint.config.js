const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
  { ignores: ['coverage/**', 'data/**'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules: { eqeqeq: 'error', 'prefer-const': 'error' }
  },
  {
    files: ['tests/**/*.js'],
    languageOptions: { globals: globals.jest }
  }
];
