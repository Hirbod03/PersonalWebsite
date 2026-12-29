module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', 'allure-report', '.eslintrc.cjs'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: '18.2' } },
  plugins: ['react-refresh'],
  overrides: [
    { files: ['playwright.config.js', 'allurerc.js', 'tests/**', 'scripts/**'], env: { node: true } },
  ],
  rules: {
    'react/jsx-no-target-blank': 'off',
    // The project doesn't use prop types
    'react/prop-types': 'off',
    // React 18 only passes this one through in lower case
    'react/no-unknown-property': ['error', { ignore: ['fetchpriority'] }],
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true, allowExportNames: ['useTheme'] },
    ],
  },
}
