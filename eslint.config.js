import globals from 'globals';

export default [
  {
    ignores: ['node_modules/**', 'dist/**', 'images/**', 'fonts/**', 'css/**', 'js/**'],
  },
  {
    files: ['src/js/**/*.js', 'src/js/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
    },
  },
  {
    files: ['scripts/**/*.mjs', 'tests/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
  },
];
