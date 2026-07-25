const { defineConfig } = require( '@playwright/test' );

// npm sets FORCE_COLOR for the reporter; avoid Node's dual color-env warning.
delete process.env.NO_COLOR;

module.exports = defineConfig( {
	testDir: './tests/e2e',
	fullyParallel: false,
	retries: process.env.CI ? 1 : 0,
	workers: 1,
	reporter: process.env.CI
		? [ [ 'github' ], [ 'html', { open: 'never' } ] ]
		: 'list',
	use: {
		baseURL: process.env.WP_BASE_URL || 'http://localhost:8791',
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
		video: 'retain-on-failure',
	},
	projects: [
		{
			name: 'chromium',
			use: { browserName: 'chromium' },
		},
	],
} );
