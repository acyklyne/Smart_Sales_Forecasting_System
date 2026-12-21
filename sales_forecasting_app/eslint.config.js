import react from 'eslint-plugin-react';
import hooks from 'eslint-plugin-react-hooks';

export default [{
  files: ['src/**/*.{js,jsx}'],
  languageOptions: {
    parserOptions: { ecmaFeatures: { jsx: true } },
    globals: {
      document: 'readonly', window: 'readonly', location: 'readonly',
      AbortController: 'readonly', Blob: 'readonly', URL: 'readonly', setTimeout: 'readonly',
    },
  },
  plugins: { react, 'react-hooks': hooks },
  rules: {
    ...hooks.configs.recommended.rules,
    'no-undef': 'error',
    'no-unused-vars': 'error',
    'react/jsx-uses-vars': 'error',
    'react/jsx-no-undef': 'error',
    'react/jsx-key': 'error',
  },
}];
