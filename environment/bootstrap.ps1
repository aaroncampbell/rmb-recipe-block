[CmdletBinding()]
param(
	[ValidateSet( 'stable', 'trunk', 'all' )]
	[string] $Target = 'stable'
)

$ErrorActionPreference = 'Continue'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $repositoryRoot

function Invoke-Compose {
	param(
		[string[]] $Arguments,
		[switch] $AllowFailure
	)

	& docker compose @Arguments | Out-Host
	$exitCode = $LASTEXITCODE
	if ( $exitCode -ne 0 -and -not $AllowFailure ) {
		throw "docker compose failed with exit code $exitCode."
	}
	return $exitCode
}

function Initialize-WordPress {
	param(
		[string] $Name,
		[string] $Url,
		[string[]] $ComposeArguments
	)
	$wpCommand = @( 'php', '-d', 'error_reporting=24575', '/usr/local/bin/wp', '--no-color' )
	if ( $Name -eq 'trunk' ) {
		$wpCommand += '--allow-root'
	}

	Invoke-Compose -Arguments ( $ComposeArguments + @( 'up', '--detach', "db-$Name" ) ) | Out-Null
	Invoke-Compose -Arguments ( $ComposeArguments + @( 'up', '--detach', "wordpress-$Name" ) ) | Out-Null
	if ( $Name -eq 'trunk' ) {
		Invoke-Compose -Arguments ( $ComposeArguments + @( 'run', '--rm', 'cli-trunk' ) + $wpCommand + @( 'core', 'download', '--version=nightly', '--force', '--skip-content' ) ) | Out-Null
	}
	$runtimeDirectory = if ( $Name -eq 'trunk' ) { 'wordpress-trunk-next' } else { "wordpress-$Name" }
	$wordpressPath = Join-Path $repositoryRoot ".runtime/$runtimeDirectory/wp-load.php"
	for ( $attempt = 0; $attempt -lt 60 -and -not ( Test-Path -LiteralPath $wordpressPath ); $attempt++ ) {
		Start-Sleep -Seconds 1
	}
	if ( -not ( Test-Path -LiteralPath $wordpressPath ) ) {
		throw "WordPress files were not initialized for $Name."
	}

	$installed = Invoke-Compose -Arguments ( $ComposeArguments + @( 'run', '--rm', "cli-$Name" ) + $wpCommand + @( 'core', 'is-installed' ) ) -AllowFailure
	if ( $installed -ne 0 ) {
		Invoke-Compose -Arguments ( $ComposeArguments + @( 'run', '--rm', "cli-$Name" ) + $wpCommand + @(
			'core', 'install', "--url=$Url", '--title=Recipe Block Test', '--admin_user=admin',
			'--admin_password=local-test-only', '--admin_email=admin@example.test', '--skip-email', '--quiet'
		) ) | Out-Null
	}

	$active = Invoke-Compose -Arguments ( $ComposeArguments + @( 'run', '--rm', "cli-$Name" ) + $wpCommand + @( 'plugin', 'is-active', 'christens-recipes-recipe-block' ) ) -AllowFailure
	if ( $active -ne 0 ) {
		Invoke-Compose -Arguments ( $ComposeArguments + @( 'run', '--rm', "cli-$Name" ) + $wpCommand + @( 'plugin', 'activate', 'christens-recipes-recipe-block', '--quiet' ) ) | Out-Null
	}
	Invoke-Compose -Arguments ( $ComposeArguments + @( 'run', '--rm', "cli-$Name" ) + $wpCommand + @( 'core', 'version' ) ) | Out-Null
}

if ( $Target -in 'stable', 'all' ) {
	Initialize-WordPress -Name 'stable' -Url 'http://localhost:8791' -ComposeArguments @( '--profile', 'tools' )
}

if ( $Target -in 'trunk', 'all' ) {
	Initialize-WordPress -Name 'trunk' -Url 'http://localhost:8792' -ComposeArguments @( '--profile', 'trunk' )
}
