const { execFileSync } = require( 'node:child_process' );

const { test, expect } = require( '@playwright/test' );
const { injectAxe, checkA11y } = require( 'axe-playwright' );

const fixtureSlugs = [
	'recipe-block-fixture-installed-1-1-2-save',
	'recipe-block-fixture-missing-image-long-text',
	'recipe-block-fixture-multiple-groups-footnotes',
	'recipe-block-fixture-two-recipes-one-post',
];

async function login( page ) {
	await page.goto( '/wp-login.php' );
	await page.getByLabel( 'Username or Email Address' ).fill( 'admin' );
	await page
		.getByLabel( 'Password', { exact: true } )
		.fill( 'local-test-only' );
	await page.getByRole( 'button', { name: 'Log In' } ).click();
	await expect( page.locator( 'body' ) ).toHaveClass( /wp-admin/ );
}

async function getPost( request, slug ) {
	const response = await request.get( `/wp-json/wp/v2/posts?slug=${ slug }` );
	expect( response.ok() ).toBeTruthy();
	const posts = await response.json();
	expect( posts ).toHaveLength( 1 );
	return posts[ 0 ];
}

async function closeWelcomeGuide( page ) {
	const dialog = page.getByRole( 'dialog', {
		name: 'Welcome to the editor',
	} );
	if ( await dialog.isVisible() ) {
		await dialog.getByRole( 'button', { name: 'Close' } ).click();
	}
}

test.beforeAll( () => {
	execFileSync(
		'docker',
		[
			'compose',
			'--profile',
			'tools',
			'run',
			'--rm',
			'cli-stable',
			'php',
			'-d',
			'error_reporting=24575',
			'/usr/local/bin/wp',
			'--no-color',
			'eval-file',
			'/tests/runtime/import-fixtures.php',
		],
		{ cwd: process.cwd(), stdio: 'pipe' }
	);
} );

for ( const slug of fixtureSlugs ) {
	test( `${ slug } loads, edits, saves, reloads, and validates`, async ( {
		page,
		request,
	} ) => {
		const consoleProblems = [];
		page.on( 'console', ( message ) => {
			if ( [ 'error', 'warning' ].includes( message.type() ) ) {
				consoleProblems.push( message.text() );
			}
		} );
		page.on( 'pageerror', ( error ) =>
			consoleProblems.push( error.message )
		);

		const post = await getPost( request, slug );
		await login( page );
		await page.goto( `/wp-admin/post.php?post=${ post.id }&action=edit` );
		await closeWelcomeGuide( page );

		const editor = page
			.locator( 'iframe[name="editor-canvas"]' )
			.contentFrame();
		await expect(
			editor
				.locator(
					'.wp-block-ryelle-recipe, [data-type="ryelle/recipe"]'
				)
				.first()
		).toBeVisible();
		await expect(
			page.getByText(
				'This block contains unexpected or invalid content'
			)
		).toHaveCount( 0 );
		await expect( editor.locator( '.block-editor-warning' ) ).toHaveCount(
			0
		);

		const firstDirection = editor
			.locator(
				'.rmb-recipe-block__directions .rmb-recipe-list-editor__item [contenteditable="true"]'
			)
			.first();
		await firstDirection.click();
		await firstDirection.press( 'End' );
		await firstDirection.pressSequentially( ' test' );

		const saveButton = page.getByRole( 'button', {
			name: 'Save',
			exact: true,
		} );
		await expect( saveButton ).toBeEnabled();
		await saveButton.click();
		await expect(
			page.getByTestId( 'snackbar' ).getByText( 'Post updated.' )
		).toBeVisible();

		await page.reload();
		await expect(
			editor
				.locator(
					'.wp-block-ryelle-recipe, [data-type="ryelle/recipe"]'
				)
				.first()
		).toBeVisible();
		await expect(
			page.getByText(
				'This block contains unexpected or invalid content'
			)
		).toHaveCount( 0 );
		await expect( editor.locator( '.block-editor-warning' ) ).toHaveCount(
			0
		);

		expect( consoleProblems ).toEqual( [] );
	} );
}

test( 'rendered recipe and editor controls have no serious accessibility violations', async ( {
	page,
	request,
} ) => {
	const post = await getPost(
		request,
		'recipe-block-fixture-multiple-groups-footnotes'
	);
	await page.goto( post.link );
	await injectAxe( page );
	await checkA11y( page, '.wp-block-ryelle-recipe', {
		includedImpacts: [ 'critical', 'serious' ],
	} );

	await login( page );
	await page.goto( `/wp-admin/post.php?post=${ post.id }&action=edit` );
	await closeWelcomeGuide( page );
	const editor = page
		.locator( 'iframe[name="editor-canvas"]' )
		.contentFrame();
	await expect(
		editor.locator( '.rmb-recipe-list-editor' ).first()
	).toBeVisible();
	await expect(
		editor.getByRole( 'button', { name: 'Add ingredient' } ).first()
	).toBeVisible();
	await expect(
		editor.getByRole( 'button', { name: /Remove ingredient 1/ } ).first()
	).toBeVisible();
} );
