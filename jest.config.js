module.exports = {
	preset: '@wordpress/jest-preset-default',
	roots: [ '<rootDir>/src' ],
	testMatch: [ '**/test/**/*.test.js' ],
	testPathIgnorePatterns: [ '/node_modules/', '/.runtime/', '/build/' ],
};
