# Build and Test Guide for Android

## Prerequisites

- Android device connected via USB with USB debugging enabled
- ADB installed and in PATH
- Run `adb devices` to verify device is connected

## TL;DR - Quick Commands

> 💡 **All commands below assume you're in the project root** (`D:\GitHub\simplehabbits`)

**Build Release APK:**

```powershell
Set-Location android; $env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'; .\gradlew assembleRelease --no-daemon
```

**Install and Launch (from project root):**

```powershell
adb install -r android\app\build\outputs\apk\release\app-release.apk; adb shell am start -n com.studiovibex.simplehabbits/.MainActivity
```

**Or if you're in android directory:**

```powershell
adb install -r app\build\outputs\apk\release\app-release.apk; adb shell am start -n com.studiovibex.simplehabbits/.MainActivity
```

**View Logs:**

```powershell
adb logcat | Select-String "simplehabbits"
```

> 📖 See below for detailed explanations and troubleshooting

---

## 🚨 Important: How to Run Commands

**All build commands in this guide use semicolons (`;`) to chain multiple PowerShell commands together on one line.**

**Why this matters:**

- ✅ `Set-Location android; $env:GRADLE_USER_HOME='...'; .\gradlew ...` → All commands run in same session, environment variable works
- ❌ Running `cd android` on separate line → Environment variable gets lost, build fails

**Golden Rule:** Always copy and paste the ENTIRE command line including all semicolons. Never split them into separate lines.

---

## 📂 Understanding File Paths

**APK paths depend on your current working directory:**

| Your Current Directory                             | Path to Release APK                                     |
| -------------------------------------------------- | ------------------------------------------------------- |
| Project root (`D:\GitHub\simplehabbits`)           | `android\app\build\outputs\apk\release\app-release.apk` |
| Android folder (`D:\GitHub\simplehabbits\android`) | `app\build\outputs\apk\release\app-release.apk`         |

**Check your current directory:**

```powershell
Get-Location  # or pwd
```

**Navigate to project root:**

```powershell
Set-Location D:\GitHub\simplehabbits
```

> 💡 **Tip:** All commands in this guide that start with `Set-Location android;` assume you're starting from the project root.

---

## Quick Reference

> ⚠️ **IMPORTANT:** Run these as SINGLE commands (all on one line with semicolons). Do NOT run `cd android` separately or the environment variable won't be set!

### Build Release APK (Standalone)

```powershell
# Copy and run this entire line from project root
Set-Location android; $env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'; .\gradlew assembleRelease --no-daemon
```

**Output:** `android\app\build\outputs\apk\release\app-release.apk`

### Build Debug APK (Requires Metro)

```powershell
# Copy and run this entire line from project root
Set-Location android; $env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'; .\gradlew assembleDebug --no-daemon
```

**Output:** `android\app\build\outputs\apk\debug\app-debug.apk`

### Install APK on Device

```powershell
# From project root (D:\GitHub\simplehabbits)
adb install -r android\app\build\outputs\apk\release\app-release.apk
# or
adb install -r android\app\build\outputs\apk\debug\app-debug.apk

# If you're already in android directory (D:\GitHub\simplehabbits\android)
adb install -r app\build\outputs\apk\release\app-release.apk
# or
adb install -r app\build\outputs\apk\debug\app-debug.apk
```

### Launch App

```powershell
adb shell am start -n com.studiovibex.simplehabbits/.MainActivity
```

### Force Stop App

```powershell
adb shell am force-stop com.studiovibex.simplehabbits
```

---

## Detailed Build Instructions

### Option 1: Release Build (Recommended for Testing)

Release builds include the bundled JavaScript and don't require Metro bundler.

**Steps:**

1. From the project root, run this complete command:

   ```powershell
   Set-Location android; $env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'; .\gradlew assembleRelease --no-daemon
   ```

   > ⚠️ **CRITICAL:** Copy and paste the ENTIRE line above. The semicolons chain the commands together so they run in sequence in the same PowerShell session.

   ⏱️ First build: ~50 minutes | Subsequent builds: ~2-5 minutes

2. Install on device (from project root):

   ```powershell
   adb install -r android\app\build\outputs\apk\release\app-release.apk
   ```

   Or if you're still in the android directory after building:

   ```powershell
   adb install -r app\build\outputs\apk\release\app-release.apk
   ```

3. Launch and test:
   ```powershell
   adb shell am start -n com.studiovibex.simplehabbits/.MainActivity
   ```

### Option 2: Debug Build (For Development with Metro)

Debug builds require Metro bundler to be running.

**Steps:**

1. Start Metro bundler in one terminal:

   ```powershell
   npx expo start
   ```

2. In another terminal, build and install debug APK:

   ```powershell
   # From project root
   Set-Location android; $env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'; .\gradlew assembleDebug --no-daemon; Set-Location ..; adb install -r android\app\build\outputs\apk\debug\app-debug.apk
   ```

   > ⚠️ Run the entire line above as one command. Note: This command navigates back to project root (`Set-Location ..`) before installing so the path is correct.

3. Launch app (it will connect to Metro):
   ```powershell
   adb shell am start -n com.studiovibex.simplehabbits/.MainActivity
   ```

---

## Troubleshooting

### Issue: Gradle Cache Lock Error

**Error Message:**

```
Could not move temporary workspace (...transforms\30ac218fadc2c9d158c97e5b325c3e19...)
```

**Cause:** You forgot to set the `$env:GRADLE_USER_HOME` environment variable, or another Java/Gradle process is locking the global cache.

**Solution 1 (Most Common):**
Make sure you run ALL commands together with semicolons from the project root:

```powershell
# ✅ CORRECT - All commands on one line with semicolons
Set-Location android; $env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'; .\gradlew assembleRelease --no-daemon

# ❌ WRONG - Running cd separately
cd android
$env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'
.\gradlew assembleRelease --no-daemon

# ❌ WRONG - Environment variable on separate line
Set-Location android
$env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'
.\gradlew assembleRelease --no-daemon
```

**Solution 2 (If still failing):**
Stop all Gradle daemons and Java processes:

```powershell
Set-Location android; .\gradlew --stop
Get-Process java,javaw -ErrorAction SilentlyContinue | Stop-Process -Force
```

Then retry the build with the full command:

```powershell
Set-Location android; $env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'; .\gradlew assembleRelease --no-daemon
```

**Solution 3 (Nuclear option):**
Restart your PC to clear all locked cache files, then you can try using the default cache without the workaround.

### Issue: "No such file or directory" when installing APK

**Error Message:**

```
adb.exe: failed to stat android\app\build\outputs\apk\release\app-release.apk: No such file or directory
```

**Cause:** You're using the wrong path for your current directory.

**Solution:**
Check where you are and use the correct path:

```powershell
# Check your current location
Get-Location

# If you're in project root (D:\GitHub\simplehabbits):
adb install -r android\app\build\outputs\apk\release\app-release.apk

# If you're in android folder (D:\GitHub\simplehabbits\android):
adb install -r app\build\outputs\apk\release\app-release.apk

# Or navigate to project root first:
Set-Location D:\GitHub\simplehabbits
adb install -r android\app\build\outputs\apk\release\app-release.apk
```

### Issue: App Stuck on Splash Screen

**Cause:** Debug APK installed without Metro bundler running.

**Solutions:**

- **Option A:** Install release APK instead (includes bundled JS)
- **Option B:** Start Metro bundler before launching debug build

### Issue: "Unable to load script" Error

**Cause:** Debug build trying to connect to Metro but it's not running.

**Solution:**

```powershell
# Terminal 1: Start Metro
npx expo start

# Terminal 2: Connect ADB reverse (for USB devices)
adb reverse tcp:8081 tcp:8081

# Launch app
adb shell am start -n com.studiovibex.simplehabbits/.MainActivity
```

### Issue: Device Not Found

**Check connection:**

```powershell
adb devices
```

**If no devices listed:**

1. Enable USB debugging on phone (Settings → Developer Options)
2. Reconnect USB cable
3. Accept "Allow USB debugging" prompt on phone
4. Run `adb devices` again

---

## Viewing Logs

### View All App Logs

```powershell
adb logcat | Select-String "simplehabbits"
```

### View Only Errors

```powershell
adb logcat *:E | Select-String "simplehabbits"
```

### Clear Logs and Monitor Fresh Start

```powershell
adb logcat -c
adb shell am force-stop com.studiovibex.simplehabbits
adb shell am start -n com.studiovibex.simplehabbits/.MainActivity
adb logcat | Select-String "simplehabbits|ReactNative"
```

### Save Logs to File

```powershell
adb logcat | Select-String "simplehabbits" | Out-File -FilePath logs.txt
```

---

## Clean Build (When Things Go Wrong)

**Full clean and rebuild:**

```powershell
# From project root - clean
Set-Location android; $env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'; .\gradlew clean --no-daemon

# Rebuild from project root
Set-Location android; $env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'; .\gradlew assembleRelease --no-daemon

# Uninstall and reinstall (from project root)
adb uninstall com.studiovibex.simplehabbits
adb install android\app\build\outputs\apk\release\app-release.apk
```

**Nuclear option (clear everything):**

```powershell
cd android
Remove-Item -Recurse -Force .gradle, build, app/build
cd ..
Remove-Item -Recurse -Force .gradle-user-home
npm run clean
```

---

## Testing Checklist

After installing a new build:

- [ ] App launches without crashing
- [ ] No errors in logcat
- [ ] Splash screen dismisses properly
- [ ] Main navigation works
- [ ] Test core features:
  - [ ] Create habit
  - [ ] Check in habit
  - [ ] View progress
  - [ ] Edit habit
  - [ ] Delete habit

---

## Common Commands Reference

```powershell
# Check connected devices
adb devices

# Install APK (replace existing)
adb install -r path/to/app.apk

# Uninstall app
adb uninstall com.studiovibex.simplehabbits

# Launch app
adb shell am start -n com.studiovibex.simplehabbits/.MainActivity

# Stop app
adb shell am force-stop com.studiovibex.simplehabbits

# Clear app data
adb shell pm clear com.studiovibex.simplehabbits

# View logcat
adb logcat

# Clear logcat
adb logcat -c

# Reverse port for Metro (debug builds)
adb reverse tcp:8081 tcp:8081

# Take screenshot
adb shell screencap -p /sdcard/screenshot.png
adb pull /sdcard/screenshot.png

# Record screen (Ctrl+C to stop)
adb shell screenrecord /sdcard/demo.mp4
adb pull /sdcard/demo.mp4
```

---

## Build Types Comparison

| Feature                | Debug Build | Release Build        |
| ---------------------- | ----------- | -------------------- |
| Metro bundler required | ✅ Yes      | ❌ No                |
| JavaScript bundled     | ❌ No       | ✅ Yes               |
| Hot reload             | ✅ Yes      | ❌ No                |
| Dev tools accessible   | ✅ Yes      | ❌ No                |
| Optimized/minified     | ❌ No       | ✅ Yes               |
| APK size               | Smaller     | Larger               |
| Build time             | Faster      | Slower               |
| Best for               | Development | Testing/Distribution |

---

## Notes

- **Gradle Cache Workaround:** The `$env:GRADLE_USER_HOME` workaround is temporary. After restarting your PC, you can try using the default cache again.
- **Build Times:** First build downloads dependencies (~50 min). Subsequent builds are much faster (~2-5 min).
- **Metro Connection:** Debug builds try to connect to `localhost:8081`. Use `adb reverse tcp:8081 tcp:8081` for USB devices.
- **APK Location:** Release APKs are in `android/app/build/outputs/apk/release/`, Debug in `.../debug/`

---

## Quick Test Workflow

**For daily development testing:**

1. Make code changes
2. Fast refresh via Metro (debug mode) OR
3. Quick rebuild and test (one-liner from project root):
   ```powershell
   Set-Location android; $env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'; .\gradlew assembleRelease --no-daemon; Set-Location ..; adb install -r android\app\build\outputs\apk\release\app-release.apk; adb shell am start -n com.studiovibex.simplehabbits/.MainActivity
   ```
   > Note: This command navigates to android folder, builds, returns to project root, then installs with correct path.

**For final testing before release:**

1. Clean build
2. Install release APK
3. Test all features
4. Check performance
5. Review logs for warnings/errors

---

## Common Mistakes to Avoid

❌ **Don't do this:**

```powershell
cd android
.\gradlew assembleRelease --no-daemon
```

Problem: Missing environment variable, build will fail with cache lock error

❌ **Don't do this:**

```powershell
cd android
$env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'
.\gradlew assembleRelease --no-daemon
```

Problem: Running commands on separate lines doesn't preserve the environment variable

❌ **Don't do this:**

```powershell
# You're in android folder
adb install -r android\app\build\outputs\apk\release\app-release.apk
```

Problem: Wrong path - you're trying to access `android\android\app\...` which doesn't exist

✅ **Do this instead:**

```powershell
# From project root - all on one line with semicolons
Set-Location android; $env:GRADLE_USER_HOME='D:\GitHub\simplehabbits\.gradle-user-home'; .\gradlew assembleRelease --no-daemon

# Then install with correct path based on your location
Get-Location  # Check where you are first

# If in project root:
adb install -r android\app\build\outputs\apk\release\app-release.apk

# If in android folder:
adb install -r app\build\outputs\apk\release\app-release.apk
```

Success: Commands chained properly, paths match your current directory
