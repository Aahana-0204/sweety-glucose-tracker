param([string]$PostgresBin = '', [int]$Port = 55432)
$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path -Parent $PSScriptRoot
if (!$PostgresBin) {
  $installation = Get-ChildItem -LiteralPath (Join-Path $env:ProgramFiles 'PostgreSQL') -Directory |
    Where-Object Name -Match '^\d+$' | Sort-Object { [int]$_.Name } -Descending | Select-Object -First 1
  if (!$installation) { throw 'Install PostgreSQL 16+ or supply -PostgresBin.' }
  $PostgresBin = Join-Path $installation.FullName 'bin'
}
$taskLocal = Join-Path $taskRoot '.local'
$taskData = Join-Path $taskLocal 'pgdata'
New-Item -ItemType Directory -Force -Path $taskLocal | Out-Null
if (!(Test-Path -LiteralPath (Join-Path $taskData 'PG_VERSION'))) {
  & (Join-Path $PostgresBin 'initdb.exe') -D $taskData -U sweety_local -A trust --encoding=UTF8 --locale=C
  if ($LASTEXITCODE -ne 0) { throw 'Could not initialize the local database cluster.' }
}
& (Join-Path $PostgresBin 'pg_ctl.exe') -D $taskData status
if ($LASTEXITCODE -ne 0) {
  & (Join-Path $PostgresBin 'pg_ctl.exe') -D $taskData -l (Join-Path $taskLocal 'postgres.log') -o "-h 127.0.0.1 -p $Port" start
  if ($LASTEXITCODE -ne 0) { throw 'Could not start PostgreSQL. Check the local log and port.' }
}
foreach ($database in @('sweety_db', 'sweety_test_db')) {
  $exists = & (Join-Path $PostgresBin 'psql.exe') -h 127.0.0.1 -p $Port -U sweety_local -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$database'"
  if ($LASTEXITCODE -ne 0) { throw 'Could not connect to the local cluster.' }
  if ($exists -ne '1') {
    & (Join-Path $PostgresBin 'createdb.exe') -h 127.0.0.1 -p $Port -U sweety_local $database
    if ($LASTEXITCODE -ne 0) { throw "Could not create $database." }
  }
}
$taskEnv = Join-Path $taskRoot '.env'
if (!(Test-Path -LiteralPath $taskEnv)) {
  $bytes = New-Object byte[] 48
  $random = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $random.GetBytes($bytes)
  $random.Dispose()
  $secret = [BitConverter]::ToString($bytes).Replace('-', '').ToLowerInvariant()
  @"
DATABASE_URL=postgresql://sweety_local@127.0.0.1:$Port/sweety_db
TEST_DATABASE_URL=postgresql://sweety_local@127.0.0.1:$Port/sweety_test_db
JWT_SECRET=$secret
PORT=4000
CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4000,http://127.0.0.1:4000
NODE_ENV=development
"@ | Set-Content -LiteralPath $taskEnv -Encoding ASCII
  Write-Output 'Created an untracked .env with a random session secret.'
} else {
  Write-Output 'Existing .env preserved. Verify its database URLs match the selected local port.'
}
Write-Output "Local development PostgreSQL is available on 127.0.0.1:$Port."
Write-Output 'This isolated cluster uses local trust authentication. Use password authentication for shared or deployed environments.'
