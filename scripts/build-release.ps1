[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent $PSScriptRoot
$version = ( Get-Content -LiteralPath ( Join-Path $repositoryRoot 'package.json' ) -Raw | ConvertFrom-Json ).version
$stageRoot = Join-Path $repositoryRoot '.runtime/release-stage'
$pluginRoot = Join-Path $stageRoot 'recipe-block'
$artifactDirectory = Join-Path $repositoryRoot 'artifacts'
$artifactPath = Join-Path $artifactDirectory "recipe-block-$version.zip"

if ( -not $stageRoot.StartsWith( $repositoryRoot, [System.StringComparison]::OrdinalIgnoreCase ) ) {
	throw 'Release staging path escaped the repository.'
}

npm run build
if ( $LASTEXITCODE -ne 0 ) {
	throw 'The production build failed.'
}

if ( Test-Path -LiteralPath $stageRoot ) {
	Remove-Item -LiteralPath $stageRoot -Recurse -Force
}
New-Item -ItemType Directory -Path $pluginRoot -Force | Out-Null
New-Item -ItemType Directory -Path $artifactDirectory -Force | Out-Null

foreach ( $file in @( 'rmb-recipe-block.php', 'readme.txt', 'THIRD-PARTY-NOTICES.md' ) ) {
	Copy-Item -LiteralPath ( Join-Path $repositoryRoot $file ) -Destination $pluginRoot
}
foreach ( $directory in @( 'build', 'includes' ) ) {
	Copy-Item -LiteralPath ( Join-Path $repositoryRoot $directory ) -Destination $pluginRoot -Recurse
}

if ( Test-Path -LiteralPath $artifactPath ) {
	Remove-Item -LiteralPath $artifactPath -Force
}
Compress-Archive -LiteralPath $pluginRoot -DestinationPath $artifactPath -CompressionLevel Optimal

$unexpected = Get-ChildItem -LiteralPath $pluginRoot -Recurse -File | Where-Object {
	$_.FullName -match '(node_modules|vendor|tests|src|\.git)'
}
if ( $unexpected ) {
	throw "Development files entered the release: $($unexpected.FullName -join ', ')"
}

Write-Host "Created $artifactPath"
