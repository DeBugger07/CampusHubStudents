# Full health check: build, tests, API smoke test (400/404/409), React lint + build, dev-server proxy.
# Run from Explorer with tools\verify.cmd. Everything is written to verify.log in the solution folder.
$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$log = Join-Path $root 'verify.log'
$apiBase = 'http://localhost:5080'

function Log([string]$message) { $message | Out-File -FilePath $log -Append -Encoding utf8 }
function Run([string]$title, [scriptblock]$command) {
    Log ""
    Log "=================== $title ==================="
    & $command 2>&1 | ForEach-Object { "$_" } | Out-File -FilePath $log -Append -Encoding utf8
    Log ">>> $title exit code: $LASTEXITCODE"
}
function Call([string]$method, [string]$path, $body = $null, [string]$expect = '') {
    $uri = "$apiBase$path"
    $json = if ($null -ne $body) { $body | ConvertTo-Json -Depth 5 } else { $null }
    try {
        $response = Invoke-WebRequest -Uri $uri -Method $method -Body $json -ContentType 'application/json' -UseBasicParsing -TimeoutSec 20
        $status = [int]$response.StatusCode
        $content = $response.Content
    } catch {
        $status = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { -1 }
        $content = if ($_.ErrorDetails) { $_.ErrorDetails.Message } else { $_.Exception.Message }
    }
    $short = if ($content -and $content.Length -gt 400) { $content.Substring(0, 400) + '...' } else { $content }
    $verdict = if ($expect -and "$status" -ne $expect) { "  <-- EXPECTED $expect" } else { '' }
    Log "$method $path -> $status$verdict"
    Log "    $short"
    return $content
}

"=== CampusHub verify $(Get-Date -Format s) ===" | Out-File -FilePath $log -Encoding utf8
Run 'dotnet SDKs' { dotnet --list-sdks }
Run 'node / npm' { node --version; npm --version }
Run 'dotnet restore + build' { dotnet build CampusHub.sln -c Debug -nologo }
Run 'dotnet test' { dotnet test CampusHub.sln -c Debug --no-build -nologo }

# ---------------- API smoke test ----------------
Log ""
Log "=================== API smoke test ==================="
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$apiDir = Join-Path $root 'src\CampusHub.Api'
$apiDll = Get-ChildItem (Join-Path $apiDir 'bin\Debug') -Recurse -Filter 'CampusHub.Api.dll' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1 -ExpandProperty FullName
$api = $null
if ($apiDll -and (Test-Path $apiDll)) {
    $api = Start-Process dotnet -ArgumentList "`"$apiDll`"", '--urls', $apiBase -WorkingDirectory $apiDir `
        -PassThru -WindowStyle Hidden -RedirectStandardOutput (Join-Path $root 'verify-api-out.log') -RedirectStandardError (Join-Path $root 'verify-api-err.log')
    $isUp = $false
    for ($i = 0; $i -lt 40 -and -not $isUp; $i++) {
        Start-Sleep -Seconds 1
        try { Invoke-WebRequest "$apiBase/api/departments" -UseBasicParsing -TimeoutSec 3 | Out-Null; $isUp = $true } catch { }
    }
    Log "API started: $isUp"
    if ($isUp) {
        Call GET '/swagger/v1/swagger.json' $null '200' | Out-Null
        $departments = Call GET '/api/departments' $null '200' | ConvertFrom-Json
        Call GET '/api/dashboard/summary' $null '200' | Out-Null
        Call GET '/api/students?search=a&status=Active&page=1&pageSize=5' $null '200' | Out-Null
        Call GET '/api/students?page=0' $null '400' | Out-Null
        $mca = $departments | Where-Object { $_.code -eq 'MCA' } | Select-Object -First 1

        Call POST '/api/students' @{ firstName = ''; lastName = 'Test'; email = 'bad'; rollNumber = '1'; departmentId = '00000000-0000-0000-0000-000000000000'; semester = 12 } '400' | Out-Null
        Call GET "/api/students/$([guid]::NewGuid())" $null '404' | Out-Null
        Call DELETE "/api/departments/$($mca.id)" $null '409' | Out-Null

        $finalYear = (Call GET '/api/students?search=CSE21041' | ConvertFrom-Json).items[0]
        Call POST "/api/students/$($finalYear.id)/promote" $null '409' | Out-Null
        $second = (Call GET '/api/students?search=MCA24001' | ConvertFrom-Json).items[0]
        Call POST "/api/students/$($second.id)/graduate" $null '409' | Out-Null
        Call POST "/api/students/$($second.id)/promote" $null '200' | Out-Null

        $newStudent = @{ firstName = 'Verify'; lastName = 'Script'; email = 'verify.script@campushub.edu'; rollNumber = 'MCA24999'; departmentId = $mca.id; semester = 1 }
        $created = Call POST '/api/students' $newStudent '201' | ConvertFrom-Json
        Call POST '/api/students' $newStudent '409' | Out-Null
        Call PUT "/api/students/$($created.id)" @{ firstName = 'Verified'; lastName = 'Script'; email = 'verify.script@campushub.edu'; departmentId = $mca.id; semester = 2 } '200' | Out-Null
        Call DELETE "/api/students/$($created.id)" $null '204' | Out-Null

        $newDepartment = @{ name = 'Verification Department'; code = 'VRF'; headOfDepartment = 'Dr. Script' }
        $createdDepartment = Call POST '/api/departments' $newDepartment '201' | ConvertFrom-Json
        Call POST '/api/departments' $newDepartment '409' | Out-Null
        Call DELETE "/api/departments/$($createdDepartment.id)" $null '204' | Out-Null
    }
} else {
    Log "API dll not found at $apiDll (build failed?)"
}

# ---------------- React ----------------
Set-Location (Join-Path $root 'client')
Run 'npm install' { npm install --no-audit --no-fund }
Run 'npm run lint' { npm run lint }
Run 'npm run build' { npm run build }

if ($api -and -not $api.HasExited) {
    Log ""
    Log "=================== Vite dev server + proxy ==================="
    $vite = Start-Process cmd -ArgumentList '/c', 'npx vite --port 5173 --strictPort' -WorkingDirectory (Join-Path $root 'client') -PassThru -WindowStyle Hidden
    $viteUp = $false
    for ($i = 0; $i -lt 40 -and -not $viteUp; $i++) {
        Start-Sleep -Seconds 1
        try { Invoke-WebRequest 'http://localhost:5173/' -UseBasicParsing -TimeoutSec 3 | Out-Null; $viteUp = $true } catch { }
    }
    Log "Vite started: $viteUp"
    if ($viteUp) {
        $apiBase = 'http://localhost:5173'
        Call GET '/' $null '200' | Out-Null
        Call GET '/api/dashboard/summary' $null '200' | Out-Null
    }
    taskkill /PID $vite.Id /T /F 2>&1 | Out-Null
}

if ($api -and -not $api.HasExited) { Stop-Process -Id $api.Id -Force }
Set-Location $root
Log ""
Log "=================== API server log (errors) ==================="
if (Test-Path 'verify-api-err.log') { Get-Content 'verify-api-err.log' | Out-File -FilePath $log -Append -Encoding utf8 }
Log ""
Log "VERIFY DONE $(Get-Date -Format s)"
