import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';

const renderer = ['src/renderer/**/*.{js,jsx}'];

export default [
	{
		ignores: ['out/**', 'dist/**', '.vite/**', 'node_modules/**', 'src/renderer/dist/**'],
	},

	js.configs.recommended,

	// Everything: module syntax + import ordering
	{
		files: ['**/*.{js,jsx,mjs}'],
		languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
		plugins: { 'simple-import-sort': simpleImportSort },
		rules: {
			'simple-import-sort/exports': 'error',
			'simple-import-sort/imports': [
				'error',
				{
					groups: [
						['^\\u0000'], // side-effect imports
						['^node:'], // node builtins
						['^react', '^@?\\w'], // react first, then packages
						['^'], // absolute / aliased
						['^\\.'], // relative
						['^.+\\.s?css$'], // styles last
					],
				},
			],
		},
	},

	// Main process, preload, scripts, root config files: Node
	{
		files: ['**/*.{js,mjs}'],
		ignores: ['src/renderer/**'],
		languageOptions: { globals: globals.node },
	},

	// Renderer: React + browser
	{ ...react.configs.flat.recommended, files: renderer },
	{ ...react.configs.flat['jsx-runtime'], files: renderer },
	{
		files: renderer,
		languageOptions: {
			globals: { ...globals.browser, __APP_VERSION__: 'readonly' },
		},
		plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
		settings: { react: { version: 'detect' } },
		rules: {
			'react/prop-types': 'off', // remove if you use PropTypes
			'react-hooks/rules-of-hooks': 'error',
		},
	},

	{
		files: ['forge.config.cjs'],
		languageOptions: { globals: { __dirname: 'readonly' } },
	},

	// vite.config.js lives in the renderer folder but runs in Node
	{
		files: ['src/renderer/vite.config.js'],
		languageOptions: { globals: globals.node },
	},

	prettier, // must be last
];
