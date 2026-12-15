$ErrorActionPreference = 'Stop'
$keys = Join-Path $env:LOCALAPPDATA 'ShopBook\Signing'
$store = Join-Path $keys 'shopbook.p12'
$pass = Join-Path $keys 'password.dpapi'
$tools = Join-Path $env:LOCALAPPDATA 'Android\Sdk\build-tools\34.0.0'
$inputApk = Join-Path $PSScriptRoot 'app\build\outputs\apk\release\app-release-unsigned.apk'
$release = Join-Path $PSScriptRoot 'dist'
$apk = Join-Path $release 'ShopBook-1.0.0.apk'
if (!(Test-Path $inputApk)) { throw 'Build assembleRelease first.' }
New-Item -ItemType Directory -Force $release,$keys | Out-Null
if (!(Test-Path $pass) -and !(Test-Path $store)) {
    $random = [Security.Cryptography.RandomNumberGenerator]::GetBytes(36)
    ConvertTo-SecureString ([Convert]::ToBase64String($random)) -AsPlainText -Force |
        ConvertFrom-SecureString | Set-Content $pass
}
$secret = Get-Content $pass | ConvertTo-SecureString
$env:SHOPBOOK_SIGN = [System.Net.NetworkCredential]::new('', $secret).Password
try {
    if (!(Test-Path $store)) {
        keytool.exe -genkeypair -alias shopbook -keystore $store -storetype PKCS12 -storepass:env SHOPBOOK_SIGN -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=ShopBook Studio"
        if ($LASTEXITCODE) { throw 'Key generation failed' }
    }
    & "$tools\apksigner.bat" sign --ks $store --ks-key-alias shopbook --ks-pass env:SHOPBOOK_SIGN --out $apk $inputApk
    if ($LASTEXITCODE) { throw 'Signing failed' }
    & "$tools\apksigner.bat" verify --verbose --print-certs $apk
    if ($LASTEXITCODE) { throw 'Signature verification failed' }
    & "$tools\zipalign.exe" -c 4 $apk
    if ($LASTEXITCODE) { throw 'Alignment verification failed' }
    Get-FileHash -Algorithm SHA256 $apk | Select-Object -ExpandProperty Hash
} finally {
    Remove-Item Env:SHOPBOOK_SIGN
}

