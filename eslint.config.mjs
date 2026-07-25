import wordpress from '@wordpress/eslint-plugin';

export default [
	{
		ignores: [
			'build/**',
			'node_modules/**',
			'vendor/**',
			'.runtime/**',
			'artifacts/**',
		],
	},
	...wordpress.configs.recommended,
	{
		rules: {
			'@wordpress/i18n-text-domain': [
				'error',
				{ allowedTextDomain: 'rmb-recipe-block' },
			],
			'import/no-extraneous-dependencies': 'off',
			'import/no-unresolved': [ 'error', { ignore: [ '^@wordpress/' ] } ],
		},
	},
	{
		files: [ '**/test/**/*.js', '**/*.test.js' ],
		languageOptions: {
			globals: {
				describe: 'readonly',
				expect: 'readonly',
				test: 'readonly',
			},
		},
	},
];
