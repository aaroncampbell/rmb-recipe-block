[CmdletBinding()]
param(
	[ValidateSet( 'stable', 'trunk', 'all' )]
	[string] $Target = 'stable'
)

$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $repositoryRoot

function Initialize-WordPress {
	param(
		[string] $Name,
		[string] $Url,
		[string[]] $ComposeArguments
	)

	docker compose @ComposeArguments up --detach "db-$Name"
	if ( $Name -eq 'trunk' ) {
		docker compose @ComposeArguments run --rm cli-trunk wp core download --version=nightly --force
	}
	docker compose @ComposeArguments up --detach "wordpress-$Name"
	$wordpressPath = Join-Path $repositoryRoot ".runtime/wordpress-$Name/wp-load.php"
	for ( $attempt = 0; $attempt -lt 60 -and -not ( Test-Path -LiteralPath $wordpressPath ); $attempt++ ) {
		Start-Sleep -Seconds 1
	}
	if ( -not ( Test-Path -LiteralPath $wordpressPath ) ) {
		throw "WordPress files were not initialized for $Name."
	}

	docker compose @ComposeArguments run --rm "cli-$Name" wp core is-installed 2>$null
	if ( $LASTEXITCODE -ne 0 ) {
		docker compose @ComposeArguments run --rm "cli-$Name" wp core install `
			"--url=$Url" `
			--title='Recipe Block Test' `
			--admin_user=admin `
			--admin_password=local-test-only `
			--admin_email=admin@example.test `
			--skip-email
	}

	docker compose @ComposeArguments run --rm "cli-$Name" wp plugin activate recipe-block
	docker compose @ComposeArguments run --rm "cli-$Name" wp rewrite structure '/%postname%/' --hard
	docker compose @ComposeArguments run --rm "cli-$Name" wp core version
}

if ( $Target -in 'stable', 'all' ) {
	Initialize-WordPress -Name 'stable' -Url 'http://localhost:8791' -ComposeArguments @( '--profile', 'tools' )
}

if ( $Target -in 'trunk', 'all' ) {
	Initialize-WordPress -Name 'trunk' -Url 'http://localhost:8792' -ComposeArguments @( '--profile', 'trunk' )
}
