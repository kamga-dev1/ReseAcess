$ErrorActionPreference = 'Stop'

function Convert-SecureStringToPlainText {
    param([Security.SecureString]$Value)

    $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Value)
    try {
        return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    }
    finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    }
}

$dbUsername = Read-Host 'Utilisateur MySQL [root]'
if ([string]::IsNullOrWhiteSpace($dbUsername)) {
    $dbUsername = 'root'
}

$dbPasswordSecure = Read-Host 'Mot de passe MySQL' -AsSecureString
$adminEmail = Read-Host 'Adresse e-mail du compte admin/fournisseur'
$adminPasswordSecure = Read-Host 'Nouveau mot de passe admin (12 caracteres minimum)' -AsSecureString
$adminPasswordConfirmSecure = Read-Host 'Confirme le mot de passe admin' -AsSecureString
$adminPassword = Convert-SecureStringToPlainText $adminPasswordSecure
$adminPasswordConfirm = Convert-SecureStringToPlainText $adminPasswordConfirmSecure

if ($adminPassword -ne $adminPasswordConfirm) {
    throw 'Les deux mots de passe admin ne correspondent pas.'
}
if ($adminPassword.Length -lt 12) {
    throw 'Le mot de passe admin doit contenir au moins 12 caracteres.'
}
if ([string]::IsNullOrWhiteSpace($adminEmail)) {
    throw 'L’adresse e-mail du compte admin est obligatoire.'
}

$jwtKeyBytes = New-Object byte[] 32
$random = [Security.Cryptography.RandomNumberGenerator]::Create()
try {
    $random.GetBytes($jwtKeyBytes)
}
finally {
    $random.Dispose()
}

$env:DB_USERNAME = $dbUsername
$env:DB_PASSWORD = Convert-SecureStringToPlainText $dbPasswordSecure
$env:ADMIN_EMAIL = $adminEmail
$env:ADMIN_PASSWORD = $adminPassword
$env:JWT_SECRET = [Convert]::ToBase64String($jwtKeyBytes)

$adminPassword = $null
$adminPasswordConfirm = $null
$jwtKeyBytes = $null

Push-Location $PSScriptRoot
try {
    & mvn -B spring-boot:run
    if ($LASTEXITCODE -ne 0) {
        throw "Le backend s’est arrêté avec le code $LASTEXITCODE."
    }
}
finally {
    Pop-Location
    Remove-Item Env:\DB_USERNAME -ErrorAction SilentlyContinue
    Remove-Item Env:\DB_PASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:\ADMIN_EMAIL -ErrorAction SilentlyContinue
    Remove-Item Env:\ADMIN_PASSWORD -ErrorAction SilentlyContinue
    Remove-Item Env:\JWT_SECRET -ErrorAction SilentlyContinue
}
