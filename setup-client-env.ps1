# PowerShell script to create client .env file
$clientEnvFile = "client\.env"

if (Test-Path $clientEnvFile) {
    Write-Host "✅ client/.env already exists"
} else {
    $content = "REACT_APP_API_URL=http://localhost:5000/api"
    $content | Out-File -FilePath $clientEnvFile -Encoding utf8
    Write-Host "✅ Created client/.env file"
}

