# Testing Onboarding Persistence Issue

## Problem

User reports that onboarding shows every time they open the app, suggesting the profile isn't being saved or retrieved properly.

## Changes Made

1. **Added Debug Logging** to track data flow:
   - `user-storage.ts`: Logs when profile is saved/retrieved
   - `onboarding.tsx`: Logs when onboarding completes
   - `_layout.tsx`: Logs navigation decisions

2. **Improved Navigation Logic**:
   - Added proper state management to prevent race conditions
   - Added segment monitoring to handle navigation changes
   - Added small delay before navigation to ensure AsyncStorage write completes

3. **Test Steps**:

### In Expo Go (Development Build):

1. Open the app
2. Check Metro console for logs:
   ```
   [UserStorage] getProfile: null  (first time)
   ```
3. Complete onboarding with a name and goals
4. Check console for:
   ```
   [UserStorage] completeOnboarding called
   [UserStorage] saveProfile: {...}
   [UserStorage] Profile saved successfully
   ```
5. **Close the app completely** (swipe away from app switcher)
6. Reopen the app
7. Check console for:
   ```
   [UserStorage] getProfile: {onboardingCompleted: true, ...}
   Onboarding check - Profile: {...}
   Profile exists, navigating to tabs
   ```

### Expected Behavior:

- First launch: Shows onboarding
- After completing: Never shows onboarding again
- After clearing app data: Shows onboarding again

### Known Issue with Expo Go:

Expo Go may clear AsyncStorage when:

- The app is reloaded (development)
- Expo Go app itself is closed/reopened
- Device runs out of memory

This is a **development-only issue**. In a production build (standalone APK), AsyncStorage persists correctly across app restarts.

## Solution if Issue Persists:

If AsyncStorage isn't persisting in Expo Go, you'll need to test with a **development build** or **production build**:

```bash
pnpm expo run:android
```

This creates a standalone APK where AsyncStorage works correctly.
