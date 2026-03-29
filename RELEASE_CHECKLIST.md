# Release Checklist for Simple Habits v1.0

## 🔑 Step 1: Generate Signing Keystore (15 mins)

### Create Production Keystore

Run this command in your project root:

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore simplehabbits-release.keystore -alias simplehabbits-key -keyalg RSA -keysize 2048 -validity 10000
```

**Important Information to Provide:**

- **Password:** Choose a strong password (save it securely!)
- **First and Last Name:** Studio Vibex (or your name)
- **Organizational Unit:** Development
- **Organization:** Studio Vibex
- **City/Locality:** Your city
- **State/Province:** Your state
- **Country Code:** Your country (e.g., US, LK, etc.)

**After creation:**

1. Move keystore to a secure location: `D:\keystore\simplehabbits-release.keystore`
2. **NEVER commit keystore to git** (already in .gitignore)
3. **Backup keystore** to multiple secure locations (Google Drive, USB, etc.)
4. Save credentials in a password manager

### Store Credentials Securely

Create a file `keystore-credentials.txt` (DO NOT COMMIT):

```
Keystore Path: D:\keystore\simplehabbits-release.keystore
Keystore Password: [YOUR_PASSWORD]
Key Alias: simplehabbits-key
Key Password: [SAME_AS_KEYSTORE_PASSWORD]
```

---

## 🔧 Step 2: Configure Gradle for Release Signing

### Update `android/gradle.properties`

Add these lines (replace with your actual paths and credentials):

```properties
SIMPLEHABBITS_RELEASE_STORE_FILE=D:\\keystore\\simplehabbits-release.keystore
SIMPLEHABBITS_RELEASE_KEY_ALIAS=simplehabbits-key
SIMPLEHABBITS_RELEASE_STORE_PASSWORD=YOUR_KEYSTORE_PASSWORD
SIMPLEHABBITS_RELEASE_KEY_PASSWORD=YOUR_KEY_PASSWORD
```

**Note:** This file is already in .gitignore, so credentials won't be committed.

---

## 📦 Step 3: Build Production APK (30 mins)

### Option A: Using Expo EAS (Recommended)

1. **Install EAS CLI:**

```bash
npm install -g eas-cli
```

2. **Login to Expo:**

```bash
eas login
```

3. **Configure EAS:**

```bash
eas build:configure
```

4. **Build APK:**

```bash
eas build --platform android --profile production
```

5. **Build AAB (for Play Store):**

```bash
eas build --platform android --profile production-aab
```

### Option B: Local Build (Advanced)

```bash
cd android
./gradlew assembleRelease
```

APK will be at: `android/app/build/outputs/apk/release/app-release.apk`

---

## ✅ Step 4: Test Production Build (1-2 hours)

### Install APK on Real Device

```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

### Test Checklist

- [ ] App launches successfully
- [ ] Onboarding flow works
- [ ] Create habit (Build & Reduce types)
- [ ] Check-in (Done/Skip)
- [ ] Progress tracking displays correctly
- [ ] Templates screen loads all templates
- [ ] Dark mode toggle works
- [ ] Search and filter habits
- [ ] Edit and delete habits
- [ ] Calendar heatmap shows data
- [ ] App survives force-close and relaunch (data persists)
- [ ] No crashes or freezes
- [ ] Haptic feedback works
- [ ] Animations are smooth
- [ ] Safe areas correct on device

### Performance Tests

- [ ] App loads in < 3 seconds
- [ ] Check-ins are instant
- [ ] Scrolling is smooth (60fps)
- [ ] No memory leaks (test with 50+ habits)
- [ ] Battery drain is minimal

---

## 🎨 Step 5: Create Store Assets (2-3 hours)

### Required Assets

#### 1. High-Resolution Icon (512x512)

- [ ] Export from existing icon at 512x512 PNG
- Location: Already have at `assets/images/icon.png`

#### 2. Feature Graphic (1024x500)

- [ ] Create in Figma/Canva
- Show app logo + tagline: "Build Better Habits, One Day at a Time"
- Use brand colors: #B8E986 (light green), #7CB342 (dark green)
- Include visual of app interface (optional)

#### 3. Screenshots (Phone)

Required: Minimum 2, Recommended: 6-8 screenshots

**Screenshot List:**

1. **Today Screen** - Daily habit check-ins
2. **Progress View** - Calendar heatmap
3. **Create Habit** - Form with templates
4. **Dark Mode** - Show dark theme
5. **Statistics** - Streaks and insights
6. **Templates** - Browse habit templates
7. **Onboarding** - Welcome screen
8. **Completed State** - Celebration animation

**Dimensions:** 1080x1920 or higher (16:9 ratio)

**How to Capture:**

```bash
# Connect device and run:
adb shell screencap -p /sdcard/screenshot.png
adb pull /sdcard/screenshot.png
```

Or use Android Studio's Device Manager screenshot tool.

#### 4. Optional: Promo Video (30 seconds)

- [ ] Screen recording of key features
- [ ] Add text overlays and music
- [ ] Upload to YouTube and link in Play Console

---

## 📄 Step 6: Create Legal Documents (1 hour)

### Privacy Policy

Create `privacy-policy.html`:

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Simple Habits - Privacy Policy</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body {
        font-family: Arial, sans-serif;
        max-width: 800px;
        margin: 40px auto;
        padding: 20px;
        line-height: 1.6;
      }
      h1 {
        color: #7cb342;
      }
      h2 {
        color: #333;
        margin-top: 30px;
      }
    </style>
  </head>
  <body>
    <h1>Privacy Policy for Simple Habits</h1>
    <p><strong>Last Updated:</strong> January 29, 2026</p>

    <h2>1. Introduction</h2>
    <p>
      Simple Habits ("we", "our", or "the app") is committed to protecting your
      privacy. This policy explains our data practices.
    </p>

    <h2>2. Data Collection</h2>
    <p>
      Simple Habits is a completely offline app. We do NOT collect, transmit, or
      store any personal data on external servers.
    </p>
    <ul>
      <li>
        <strong>No Account Required:</strong> The app does not require user
        registration or authentication.
      </li>
      <li>
        <strong>No Analytics:</strong> We do not use analytics services to track
        your behavior.
      </li>
      <li>
        <strong>No Third-Party Services:</strong> The app does not connect to
        any external services.
      </li>
    </ul>

    <h2>3. Data Storage</h2>
    <p>All data is stored locally on your device using AsyncStorage:</p>
    <ul>
      <li>Habit names and settings</li>
      <li>Daily check-in logs</li>
      <li>User preferences (theme, name, goals)</li>
    </ul>
    <p>This data remains on your device and is not backed up to the cloud.</p>

    <h2>4. Data Deletion</h2>
    <p>
      All data is automatically deleted when you uninstall the app. You can also
      manually delete habits and check-ins within the app.
    </p>

    <h2>5. Permissions</h2>
    <p>The app requests only one permission:</p>
    <ul>
      <li>
        <strong>VIBRATE:</strong> Used for haptic feedback on check-ins and
        interactions.
      </li>
    </ul>

    <h2>6. Children's Privacy</h2>
    <p>
      The app does not collect data from anyone, including children under 13.
    </p>

    <h2>7. Changes to This Policy</h2>
    <p>
      We may update this policy. Changes will be posted on this page with an
      updated "Last Updated" date.
    </p>

    <h2>8. Contact Us</h2>
    <p>
      If you have questions about this privacy policy, contact us at:
      [YOUR_EMAIL]
    </p>
  </body>
</html>
```

**Hosting Options:**

1. **GitHub Pages** (Free)
   - Create a new repo: `simplehabbits-privacy`
   - Upload `privacy-policy.html`
   - Enable GitHub Pages in settings
   - URL: `https://[username].github.io/simplehabbits-privacy/privacy-policy.html`

2. **Vercel** (Free)
   - Deploy as static site
   - URL: `https://simplehabbits-privacy.vercel.app`

---

## 🚀 Step 7: Google Play Console Setup (2-3 hours)

### Create Developer Account

1. Go to [Google Play Console](https://play.google.com/console)
2. Pay $25 one-time registration fee
3. Complete identity verification
4. Accept Developer Distribution Agreement

### Create App

1. Click "Create App"
2. Fill out app details:
   - **App Name:** Simple Habits
   - **Default Language:** English (United States)
   - **App or Game:** App
   - **Free or Paid:** Free

### App Dashboard Sections

#### A. Store Listing

**App Details:**

- **App Name:** Simple Habits
- **Short Description:** (80 chars max)
  ```
  Build better habits with science-backed tracking. Calm, offline habit tracker.
  ```
- **Full Description:** (4000 chars max)

  ```
  Simple Habits helps you build better habits and reduce distractions with a science-backed, judgment-free approach.

  ✨ KEY FEATURES:

  📊 Science-Based Target Days
  - Build habits: 21-120 days based on behavioral research
  - Reduce habits: Smart timeframes for breaking bad patterns
  - Customizable targets for your unique journey

  🎯 "Never Miss Twice" Philosophy
  - Gentle reminders, no streak shaming
  - Focus on consistency over perfection
  - Life happens—get back on track without guilt

  📈 Beautiful Progress Tracking
  - Calendar heatmap (GitHub-style)
  - 7-day, 30-day, and yearly views
  - Habit strength score and streak tracking
  - Trend indicators to see your improvement

  🌙 Calm & Private
  - Completely offline—no account required
  - No analytics, no tracking, no ads
  - Dark mode for comfortable viewing
  - Haptic feedback for satisfying interactions

  💡 Smart Features
  - 15+ habit templates to get started
  - Check-in with notes for reflection
  - Search, filter, and organize habits
  - Personalized onboarding

  🎨 Beautiful Design
  - Modern, intuitive interface
  - Smooth animations
  - Safe for all screen sizes
  - Accessible and easy to use

  WHO IS THIS FOR?
  - Anyone wanting to build positive habits
  - People looking to reduce phone/social media use
  - Those seeking a calm, judgment-free tracker
  - Users who value privacy (100% offline)

  WHAT MAKES US DIFFERENT?
  - No streaks anxiety—focus on progress, not perfection
  - Science-based approach, not myths
  - Completely private—your data never leaves your device
  - Beautiful UX without overwhelming features

  Start building better habits today. Simple, calm, effective.
  ```

- **App Icon:** Upload 512x512 PNG
- **Feature Graphic:** Upload 1024x500 PNG
- **Phone Screenshots:** Upload 2-8 screenshots

**Categorization:**

- **App Category:** Productivity (or Health & Fitness)
- **Tags:** habits, productivity, self-improvement, habit tracker, goal tracker

**Contact Details:**

- **Email:** [your-email@example.com]
- **Phone:** (Optional)
- **Website:** (Optional - can link to GitHub repo)
- **Privacy Policy:** [YOUR_PRIVACY_POLICY_URL]

#### B. Store Settings

- **App Category:** Productivity
- **Tags:** Select relevant tags

#### C. Main Store Listing

- Upload all assets
- Add translations later if needed

### Content Rating

Fill out questionnaire:

- **Violence:** No
- **Blood:** No
- **Sexuality:** No
- **Drugs:** No
- **Gambling:** No
- **User Interaction:** No
- **Shares User Location:** No
- **Purchases:** No

**Expected Rating:** Everyone (PEGI 3, ESRB Everyone)

### Target Audience

- **Target Age:** Adults 18+
- **Store Presence:** Children and Adults

### Data Safety

- **Does your app collect or share user data?** No
- **Is all data encrypted in transit?** N/A
- **Can users request data deletion?** Yes (via uninstall)
- **Data Security Practices:** Data stored locally only

### App Access

- **All Functionality Available:** Yes (no login required)

---

## 📤 Step 8: Upload and Test (1 hour)

### Create Internal Testing Track

1. Go to "Testing" > "Internal Testing"
2. Create new release
3. Upload AAB file
4. Add release notes:

   ```
   Version 1.0.0 - Initial Release

   🎉 Welcome to Simple Habits!

   Features:
   - Create and track habits
   - Science-based target days
   - Progress visualization with calendar heatmap
   - Dark mode
   - Habit templates
   - Completely offline and private
   ```

5. Add testers (email addresses)
6. Save and review

### Test with Real Users

- Send test link to 5-10 people
- Collect feedback for 3-5 days
- Fix critical bugs if found
- Upload new build if needed

---

## 🎉 Step 9: Production Release (1 hour)

### Pre-Launch Checklist

- [ ] All store assets uploaded
- [ ] Privacy policy live and linked
- [ ] Content rating approved
- [ ] Data safety form completed
- [ ] Release notes written
- [ ] Internal testing completed with positive feedback
- [ ] No critical bugs found

### Create Production Release

1. Go to "Production" track
2. Create new release
3. Upload production AAB
4. Add release notes (same as internal testing)
5. Choose release type:
   - **Staged Rollout:** 10% → 50% → 100% (Recommended)
   - **Full Rollout:** 100% immediately
6. Review and publish

### Post-Launch Monitoring

**Week 1:**

- Check crash reports daily
- Respond to user reviews
- Monitor ratings
- Track installation stats

**Week 2:**

- Analyze usage patterns (from Play Console)
- Collect feature requests
- Plan v1.1 updates

---

## 📊 Success Metrics

### Week 1 Goals

- < 1% crash rate
- > 4.0 rating (if reviews)
- 50+ downloads
- No critical bugs

### Month 1 Goals

- 100+ downloads
- 99%+ crash-free rate
- Positive user feedback
- Plan v1.1 features

---

## 🔧 Troubleshooting

### Build Fails

- Check Java version (use Java 17)
- Clear Gradle cache: `cd android && ./gradlew clean`
- Delete `android/.gradle` and rebuild

### Signing Errors

- Verify keystore path in `gradle.properties`
- Check password is correct
- Ensure keystore file exists

### Play Console Rejection

- Review policy violations carefully
- Update privacy policy if needed
- Ensure all content rating questions answered correctly
- Fix and resubmit

---

## 📞 Support Resources

- **Expo Documentation:** https://docs.expo.dev/
- **Play Console Help:** https://support.google.com/googleplay/android-developer
- **React Native Docs:** https://reactnative.dev/docs/signed-apk-android

---

## ✅ Final Notes

- **Backup keystore** to multiple locations (critical!)
- **Never share keystore passwords** publicly
- **Keep credentials in password manager**
- **Monitor Play Console** for issues
- **Respond to reviews** promptly
- **Plan updates** based on user feedback

Good luck with your launch! 🚀
