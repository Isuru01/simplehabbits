# Android Development Environment Check Script

Write-Host "`n=== Checking Android Development Setup ===" -ForegroundColor Cyan

# Check JAVA_HOME
Write-Host "`n1. Checking JAVA_HOME..." -ForegroundColor Yellow
if ($env:JAVA_HOME) {
    Write-Host "   JAVA_HOME: $env:JAVA_HOME" -ForegroundColor Green
    if (Test-Path $env:JAVA_HOME) {
        Write-Host "   [OK] Path exists" -ForegroundColor Green
    } else {
        Write-Host "   [ERROR] Path does NOT exist!" -ForegroundColor Red
    }
} else {
    Write-Host "   [ERROR] JAVA_HOME not set!" -ForegroundColor Red
}

# Check Java version
Write-Host "`n2. Checking Java version..." -ForegroundColor Yellow
try {
    $javaVersion = & java -version 2>&1 | Select-Object -First 1
    Write-Host "   $javaVersion" -ForegroundColor Green
    Write-Host "   [OK] Java is accessible" -ForegroundColor Green
} catch {
    Write-Host "   [ERROR] Java command not found!" -ForegroundColor Red
}

# Check ANDROID_HOME
Write-Host "`n3. Checking ANDROID_HOME..." -ForegroundColor Yellow
if ($env:ANDROID_HOME) {
    Write-Host "   ANDROID_HOME: $env:ANDROID_HOME" -ForegroundColor Green
    if (Test-Path $env:ANDROID_HOME) {
        Write-Host "   [OK] Path exists" -ForegroundColor Green
        
        # Check for important subdirectories
        $requiredDirs = @("platform-tools", "platforms", "build-tools")
        foreach ($dir in $requiredDirs) {
            $dirPath = Join-Path $env:ANDROID_HOME $dir
            if (Test-Path $dirPath) {
                Write-Host "   [OK] $dir found" -ForegroundColor Green
            } else {
                Write-Host "   [ERROR] $dir NOT found!" -ForegroundColor Red
            }
        }
    } else {
        Write-Host "   [ERROR] Path does NOT exist!" -ForegroundColor Red
    }
} else {
    Write-Host "   [ERROR] ANDROID_HOME not set!" -ForegroundColor Red
}

# Check ANDROID_SDK_ROOT
Write-Host "`n4. Checking ANDROID_SDK_ROOT..." -ForegroundColor Yellow
if ($env:ANDROID_SDK_ROOT) {
    Write-Host "   ANDROID_SDK_ROOT: $env:ANDROID_SDK_ROOT" -ForegroundColor Green
} else {
    Write-Host "   [WARNING] ANDROID_SDK_ROOT not set (optional but recommended)" -ForegroundColor Yellow
}

# Check ADB
Write-Host "`n5. Checking ADB (Android Debug Bridge)..." -ForegroundColor Yellow
try {
    $adbVersion = & adb version 2>&1 | Select-Object -First 1
    Write-Host "   $adbVersion" -ForegroundColor Green
    Write-Host "   [OK] ADB is accessible" -ForegroundColor Green
} catch {
    Write-Host "   [ERROR] ADB command not found!" -ForegroundColor Red
    Write-Host "   Make sure C:\Android\platform-tools is in your PATH" -ForegroundColor Yellow
}

# Check Gradle
Write-Host "`n6. Checking Gradle..." -ForegroundColor Yellow
Push-Location android
try {
    $gradleVersion = & .\gradlew.bat --version 2>&1 | Select-String "Gradle" | Select-Object -First 1
    Write-Host "   $gradleVersion" -ForegroundColor Green
    Write-Host "   [OK] Gradle is working" -ForegroundColor Green
} catch {
    Write-Host "   [ERROR] Gradle check failed!" -ForegroundColor Red
}
Pop-Location

Write-Host "`n=== Environment Check Complete ===" -ForegroundColor Cyan
Write-Host "`nIf you see any [ERROR] above, please fix them before building." -ForegroundColor Yellow
Write-Host "After fixing, restart your terminal/VS Code for changes to take effect.`n" -ForegroundColor Yellow
