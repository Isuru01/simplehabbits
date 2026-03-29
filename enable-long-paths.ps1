# This script enables Windows long path support
# You must run this as Administrator

Write-Host "=======================================" -ForegroundColor Cyan
Write-Host " Enable Windows Long Path Support" -ForegroundColor Yellow
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: This script must be run as Administrator!" -ForegroundColor Red
    Write-Host ""
    Write-Host "To run as Administrator:" -ForegroundColor Yellow
    Write-Host "1. Right-click PowerShell" -ForegroundColor White
    Write-Host "2. Select 'Run as Administrator'" -ForegroundColor White
    Write-Host "3. Navigate to this directory: cd D:\GitHub\simplehabbits" -ForegroundColor White
    Write-Host "4. Run: .\enable-long-paths.ps1" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "Enabling long path support in Windows registry..." -ForegroundColor Green

try {
    New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" `
                     -Name "LongPathsEnabled" `
                     -Value 1 `
                     -PropertyType DWORD `
                     -Force | Out-Null
    
    Write-Host "✓ Long paths enabled successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "IMPORTANT: You must RESTART your computer for this to take effect." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "After restarting, you can build your APK with:" -ForegroundColor Cyan
    Write-Host "  cd D:\GitHub\simplehabbits\android" -ForegroundColor White
    Write-Host "  .\gradlew assembleRelease" -ForegroundColor White
    Write-Host ""
} catch {
    Write-Host "✗ Failed to enable long paths: $_" -ForegroundColor Red
    exit 1
}
