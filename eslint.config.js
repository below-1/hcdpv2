import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginVue from 'eslint-plugin-vue';
import vueParser from 'vue-eslint-parser';
import globals from 'globals';

export default [
	{ ignores: ['**/node_modules/**', '**/dist/**', '**/.quasar/**', '**/.output/**', '**/.vercel/**', '**/.wrangler/**', '**/*.db', 'build/**', '**/*.config.*'] },
	js.configs.recommended,
	...tseslint.configs.recommended,
	...pluginVue.configs['flat/essential'],
	{
		files: ['**/*.vue'],
		languageOptions: {
			parser: vueParser,
			globals: { ...globals.browser, ...globals.es2021 },
			parserOptions: {
				parser: tseslint.parser,
				extraFileExtensions: ['.vue']
			}
		},
		rules: {
			'vue/multi-word-component-names': ['error', { ignores: ['Block360'] }]
		}
	},
	{
		rules: {
			'@typescript-eslint/no-explicit-any': 'error'
		}
	},
	{
		files: ['**/*.vue'],
		rules: {
			'@typescript-eslint/no-explicit-any': 'warn'
		}
	},
	{
		files: ['packages/domain/**'],
		rules: {
			'no-restricted-imports': ['error', { patterns: ['zod', '@hcdp/contract', 'hono', 'vue', 'quasar', 'node:*', '@hcdp/api', '@hcdp/web'] }]
		}
	},
	{
		files: ['packages/contract/**'],
		rules: {
			'no-restricted-imports': ['error', { patterns: ['@hcdp/api', '@hcdp/web', 'hono', 'vue', 'quasar', 'node:*'] }]
		}
	},
	{
		files: ['apps/api/**'],
		rules: {
			'no-restricted-imports': ['error', { patterns: ['@hcdp/web', 'vue', 'quasar', '@hcdp/api'] }]
		}
	},
	{
		files: ['apps/web/**'],
		rules: {
			'no-restricted-imports': ['error', { patterns: ['@hcdp/api', 'hono', 'node:*', '@hcdp/web'] }]
		}
	}
];
