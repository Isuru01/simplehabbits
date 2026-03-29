# Simple Habits - Feature Plan & Development Reference

## 📋 Product Overview

**App Name:** Simple Habits  
**Type:** Offline-first habit tracking app  
**Target:** Help users build good habits and reduce distractions  
**Philosophy:** Consistency over streaks, science over myths, calm over anxiety

---

## 🎯 Core Constraints

- ✅ No authentication
- ✅ Offline only
- ✅ No backend
- ✅ Local persistence (AsyncStorage)
- ✅ Calm, non-judgmental UX
- ✅ Science-based approach

---

## 🧪 Habit Types

### 1. Build Habit
Help users develop positive behaviors (e.g., exercise, reading, meditation)

### 2. Reduce Habit
Help users minimize unwanted behaviors (e.g., social media, phone overuse)

---

## 📊 Science-Aligned Target Days

### Build Habits

| Effort Level | Behavior Examples | Default Target Days | Range |
|--------------|-------------------|---------------------|-------|
| **Simple** | Water intake, stretching, journaling | 25 days | 21-30 |
| **Moderate** | Gym, study, meditation | 67 days | 60-75 |
| **High** | Daily workouts, deep work | 105 days | 90-120 |

### Reduce Habits

| Category | Behavior Examples | Default Target Days | Range |
|----------|-------------------|---------------------|-------|
| **Distraction** | Social media, phone overuse | 45 days | 30-60 |
| **Compulsive** | Nail-biting, late-night snacking | 75 days | 60-90 |

**Important:** All target days are editable by users. UI must clearly communicate these are estimates, not guarantees.

---

## 🧠 Core Behavior Rules

### "Never Miss Twice" Logic

| Consecutive Misses | Feedback | UI Treatment |
|--------------------|----------|--------------|
| **0** (On track) | Encouraging | Green indicator |
| **1** (First miss) | Neutral, no shame | Yellow indicator, gentle reminder |
| **2+** (Second miss) | Gentle warning | Orange indicator, supportive message |

**Key Principles:**
- No streak shaming
- Focus on getting back on track
- Acknowledge that life happens
- Celebrate consistency over perfection

### Progress Display

Show progress as:
- **Percentage:** X% complete (completed days / target days)
- **Trend:** Improving ↗ / Steady → / Needs attention ↘
- **Visual:** Calendar dots, progress bars, completion circles

Avoid:
- ❌ Streak counters with "X days lost"
- ❌ Shame-based language
- ❌ Red/failure colors for misses
- ❌ Punishment mechanics

---

## 📱 Required Screens

### 1. Today / Home Screen
**Route:** `app/(tabs)/index.tsx`

**Purpose:** Daily hub for habit check-ins

**Features:**
- Display current date
- List all active habits
- Daily check-in buttons for each habit:
  - ✅ Done
  - ⏭️ Skip (no judgment)
  - ⏰ Delay (check in later)
- Show "Never Miss Twice" indicator
- Quick summary: "3 of 5 habits completed today"
- Empty state for new users

**UX Notes:**
- Haptic feedback on check-in
- Smooth animations for state changes
- Gray out completed habits
- Highlight habits needing attention

---

### 2. Create Habit Screen
**Route:** `app/create-habit.tsx`

**Purpose:** Guide users through habit creation

**Form Fields:**
1. **Habit Name** (text input)
   - Placeholder: "e.g., Morning meditation"
   - Validate: Required, max 50 characters

2. **Habit Type** (radio buttons)
   - Build Habit
   - Reduce Habit

3. **Effort Level** (for Build) / **Category** (for Reduce)
   - Build: Simple / Moderate / High
   - Reduce: Distraction / Compulsive

4. **Target Days** (number input with info)
   - Auto-calculated based on selection
   - Editable by user
   - Info text: "Based on behavioral science research. This is an estimate—adjust as needed."
   - Show range (e.g., "Recommended: 21-30 days")

5. **Start Date** (optional)
   - Default: Today
   - Allow future start dates

**CTA:** "Create Habit" button

**UX Notes:**
- Show real-time target day calculation
- Educational tooltips
- Clear visual hierarchy
- Validation with helpful errors

---

### 3. Progress Screen
**Route:** `app/progress.tsx` or `app/(tabs)/progress.tsx`

**Purpose:** Visualize habit progress over time

**Sections:**

#### A. Habit Selector
- Dropdown or tabs to switch between habits
- Show overall summary if "All Habits" selected

#### B. Last 7 Days
- Mini calendar grid (Mon-Sun)
- Color-coded dots:
  - 🟢 Green: Done
  - 🟡 Yellow: Skipped
  - ⚪ Gray: Pending/Future
- Show completion rate: "5 of 7 days"

#### C. Last 30 Days
- Summary stats:
  - Total completions
  - Completion percentage
  - Current trend

#### D. Overall Progress
- Progress bar or circle
- Text: "25 of 67 days complete (37%)"
- Trend indicator: ↗ "Improving! Last 7 days: 6/7"
- Estimated completion date (if on track)

#### E. History Log (Optional)
- Scrollable list of past check-ins
- Show dates and notes (if added)

**UX Notes:**
- Calm color palette (greens, blues)
- No red/failure colors
- Celebrate milestones (25%, 50%, 75%, 100%)
- Focus on progress, not perfection

---

### 4. Edit Habit Screen (Optional but Recommended)
**Route:** `app/edit-habit/[id].tsx`

**Purpose:** Allow users to modify habit details

**Features:**
- Edit habit name
- Adjust target days
- Archive/pause habit
- Delete habit (with confirmation)

---

## 🗄️ Data Models

### Habit Model
```typescript
interface Habit {
  id: string;                    // UUID
  name: string;                  // "Morning meditation"
  type: 'build' | 'reduce';      // Habit type
  category: HabitCategory;       // Effort/category
  targetDays: number;            // 67
  targetDaysRange: [number, number]; // [60, 75]
  startDate: string;             // ISO date: "2026-01-15"
  createdAt: string;             // ISO timestamp
  isActive: boolean;             // true (for pause/archive)
  notes?: string;                // Optional user notes
}

type HabitCategory = 
  | 'simple'      // Build - simple habits
  | 'moderate'    // Build - moderate habits
  | 'high'        // Build - high effort habits
  | 'distraction' // Reduce - distractions
  | 'compulsive'; // Reduce - compulsive habits
```

### Daily Log Model
```typescript
interface DailyLog {
  id: string;                    // UUID
  habitId: string;               // Foreign key to Habit
  date: string;                  // ISO date: "2026-01-15"
  status: 'done' | 'skipped' | 'pending'; // Check-in status
  timestamp: string;             // ISO timestamp of check-in
  notes?: string;                // Optional user notes
}
```

### Progress Summary (Computed)
```typescript
interface ProgressSummary {
  habitId: string;
  totalDays: number;             // Target days
  completedDays: number;         // Days marked 'done'
  completionPercentage: number;  // (completedDays / totalDays) * 100
  currentStreak: number;         // Consecutive 'done' days
  consecutiveMisses: number;     // Consecutive 'skipped' days
  trend: 'improving' | 'steady' | 'declining'; // Last 7 vs previous 7
  estimatedCompletionDate: string; // If on track
  last7Days: DailyLog[];         // Recent logs
  last30Days: DailyLog[];        // Monthly logs
}
```

---

## 🔧 Core Logic Implementation

### 1. Default Target Days Assignment

```typescript
function getDefaultTargetDays(
  type: 'build' | 'reduce',
  category: HabitCategory
): { targetDays: number; range: [number, number] } {
  
  if (type === 'build') {
    switch (category) {
      case 'simple':
        return { targetDays: 25, range: [21, 30] };
      case 'moderate':
        return { targetDays: 67, range: [60, 75] };
      case 'high':
        return { targetDays: 105, range: [90, 120] };
    }
  } else { // reduce
    switch (category) {
      case 'distraction':
        return { targetDays: 45, range: [30, 60] };
      case 'compulsive':
        return { targetDays: 75, range: [60, 90] };
    }
  }
  
  // Fallback
  return { targetDays: 30, range: [21, 40] };
}
```

**Usage in Create Habit:**
- Auto-populate target days when user selects category
- Show range as helper text
- Allow user to override

---

### 2. "Never Miss Twice" Logic

```typescript
function getConsecutiveMisses(logs: DailyLog[], habitStartDate: string): number {
  // Sort logs by date descending (most recent first)
  const sortedLogs = logs
    .filter(log => log.date >= habitStartDate)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  let consecutiveMisses = 0;
  const today = new Date().toISOString().split('T')[0];
  
  // Check yesterday and day before
  for (let i = 1; i <= 2; i++) {
    const checkDate = new Date();
    checkDate.setDate(checkDate.getDate() - i);
    const dateStr = checkDate.toISOString().split('T')[0];
    
    const log = sortedLogs.find(l => l.date === dateStr);
    
    if (!log || log.status === 'skipped') {
      consecutiveMisses++;
    } else if (log.status === 'done') {
      break; // Stop counting if we hit a 'done'
    }
  }
  
  return consecutiveMisses;
}

function getNeverMissTwiceMessage(consecutiveMisses: number): {
  level: 'success' | 'warning' | 'alert';
  message: string;
  color: string;
} {
  if (consecutiveMisses === 0) {
    return {
      level: 'success',
      message: 'Great! You\'re on track 🌟',
      color: 'green'
    };
  } else if (consecutiveMisses === 1) {
    return {
      level: 'warning',
      message: 'No worries—let\'s get back on track today',
      color: 'yellow'
    };
  } else {
    return {
      level: 'alert',
      message: 'Two days missed. Today is a great day to restart 💪',
      color: 'orange'
    };
  }
}
```

**Implementation:**
- Run this check when rendering habit cards
- Show indicator badge on habit card
- Display message on Home screen

---

### 3. Progress Calculation

```typescript
function calculateProgress(habit: Habit, logs: DailyLog[]): ProgressSummary {
  const completedLogs = logs.filter(log => log.status === 'done');
  const completedDays = completedLogs.length;
  const completionPercentage = (completedDays / habit.targetDays) * 100;
  
  // Consecutive misses
  const consecutiveMisses = getConsecutiveMisses(logs, habit.startDate);
  
  // Current streak
  const currentStreak = getCurrentStreak(logs);
  
  // Trend calculation (last 7 days vs previous 7 days)
  const trend = calculateTrend(logs);
  
  // Estimated completion
  const daysElapsed = Math.floor(
    (new Date().getTime() - new Date(habit.startDate).getTime()) / (1000 * 60 * 60 * 24)
  );
  const averageDailyCompletion = completedDays / daysElapsed;
  const remainingDays = habit.targetDays - completedDays;
  const estimatedDaysToComplete = Math.ceil(remainingDays / averageDailyCompletion);
  const estimatedCompletionDate = new Date();
  estimatedCompletionDate.setDate(estimatedCompletionDate.getDate() + estimatedDaysToComplete);
  
  return {
    habitId: habit.id,
    totalDays: habit.targetDays,
    completedDays,
    completionPercentage: Math.min(completionPercentage, 100),
    currentStreak,
    consecutiveMisses,
    trend,
    estimatedCompletionDate: estimatedCompletionDate.toISOString().split('T')[0],
    last7Days: logs.slice(0, 7),
    last30Days: logs.slice(0, 30)
  };
}

function calculateTrend(logs: DailyLog[]): 'improving' | 'steady' | 'declining' {
  const last7 = logs.slice(0, 7).filter(l => l.status === 'done').length;
  const previous7 = logs.slice(7, 14).filter(l => l.status === 'done').length;
  
  if (last7 > previous7 + 1) return 'improving';
  if (last7 < previous7 - 1) return 'declining';
  return 'steady';
}

function getCurrentStreak(logs: DailyLog[]): number {
  let streak = 0;
  const sortedLogs = logs.sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  
  for (const log of sortedLogs) {
    if (log.status === 'done') {
      streak++;
    } else {
      break;
    }
  }
  
  return streak;
}
```

---

## 🏗️ Technical Architecture

### Storage Layer (`lib/storage.ts`)

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

const HABITS_KEY = '@simple_habits:habits';
const LOGS_KEY = '@simple_habits:logs';

// Habits
export async function saveHabits(habits: Habit[]): Promise<void>;
export async function loadHabits(): Promise<Habit[]>;
export async function addHabit(habit: Habit): Promise<void>;
export async function updateHabit(id: string, updates: Partial<Habit>): Promise<void>;
export async function deleteHabit(id: string): Promise<void>;

// Logs
export async function saveLogs(logs: DailyLog[]): Promise<void>;
export async function loadLogs(): Promise<DailyLog[]>;
export async function addLog(log: DailyLog): Promise<void>;
export async function updateLog(id: string, updates: Partial<DailyLog>): Promise<void>;
export async function getLogsByHabitId(habitId: string): Promise<DailyLog[]>;
export async function getLogsByDate(date: string): Promise<DailyLog[]>;
```

---

### State Management (`lib/stores/habit-store.ts`)

Using **Zustand** for global state:

```typescript
interface HabitStore {
  // State
  habits: Habit[];
  logs: DailyLog[];
  isLoading: boolean;
  
  // Actions
  loadData: () => Promise<void>;
  createHabit: (habit: Omit<Habit, 'id' | 'createdAt'>) => Promise<void>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  
  checkIn: (habitId: string, status: 'done' | 'skipped') => Promise<void>;
  
  // Computed
  getHabitProgress: (habitId: string) => ProgressSummary;
  getTodayHabits: () => (Habit & { todayLog?: DailyLog })[];
}
```

---

## 🎨 Component Structure

### Core Components

1. **`components/habits/habit-card.tsx`**
   - Props: `habit`, `todayLog`, `onCheckIn`
   - Displays habit name, type, progress
   - Shows "Never Miss Twice" indicator
   - Check-in buttons

2. **`components/habits/check-in-button.tsx`**
   - Props: `status`, `onPress`, `disabled`
   - Haptic feedback on press
   - Icon + label (Done / Skip / Delay)

3. **`components/habits/progress-indicator.tsx`**
   - Props: `percentage`, `size`, `color`
   - Circular or bar progress indicator
   - Animated

4. **`components/progress/week-calendar.tsx`**
   - Props: `logs`, `startDate`
   - 7-day grid with status dots
   - Color-coded (green/yellow/gray)

5. **`components/progress/progress-chart.tsx`**
   - Props: `data`, `type` (bar/line)
   - Simple chart for 30-day view
   - Lightweight (no heavy chart libraries)

6. **`components/progress/trend-badge.tsx`**
   - Props: `trend`, `last7Count`
   - Visual indicator (↗ ↘ →)
   - Color-coded

---

## 🚀 Development Timeline (7 Days)

### Day 1-2: Foundation
- [ ] TypeScript models (`types/habit.ts`)
- [ ] Storage utilities (`lib/storage.ts`)
- [ ] Zustand store (`lib/stores/habit-store.ts`)
- [ ] Core logic functions (`lib/habit-logic.ts`)
- [ ] Test in console/terminal

### Day 3-4: Core Screens
- [ ] Today/Home screen (list + check-in)
- [ ] Create Habit screen (form + validation)
- [ ] Reusable components (HabitCard, CheckInButton)

### Day 5: Progress
- [ ] Progress screen (7-day, 30-day, overall)
- [ ] Calendar and chart components
- [ ] Trend calculation

### Day 6: Polish
- [ ] Empty states
- [ ] Edit/delete habits
- [ ] Animations & haptics
- [ ] Educational tooltips
- [ ] Handle edge cases

### Day 7: Testing
- [ ] Full user flow testing
- [ ] Performance optimization
- [ ] UX review
- [ ] Bug fixes

---

## ✅ Acceptance Criteria

### Must Have (MVP)
- ✅ Create habits with auto-calculated target days
- ✅ Daily check-in (Done / Skip)
- ✅ "Never Miss Twice" logic working
- ✅ Basic progress view (percentage)
- ✅ Data persists across app restarts
- ✅ Calm, non-judgmental UI

### Should Have
- ✅ 7-day and 30-day progress views
- ✅ Trend indicators
- ✅ Edit/delete habits
- ✅ Haptic feedback
- ✅ Empty states

### Nice to Have (Post-MVP)
- Notes on check-ins
- Habit templates
- Export data (JSON)
- Dark mode
- Widgets (iOS/Android)

---

## 📝 UX Copy Guidelines

### Tone
- ✅ Supportive, not preachy
- ✅ Scientific, not mystical
- ✅ Realistic, not perfectionist
- ❌ No guilt or shame

### Example Messages

**On First Miss:**
> "No problem! Life happens. Let's check in today."

**On Second Consecutive Miss:**
> "Two days missed—that's okay. Today is a great day to get back on track 💪"

**On Target Day Estimate:**
> "Based on behavioral science research, habits like this typically form in 60-75 days. This is an estimate—adjust as needed for your journey."

**Empty State (No Habits):**
> "Ready to build better habits? Tap '+' to create your first one."

**Progress Milestones:**
- 25%: "You're off to a great start! 🌱"
- 50%: "Halfway there! Keep going 🌟"
- 75%: "Almost there! You're doing amazing 🚀"
- 100%: "Habit formed! 🎉 You've completed your journey."

---

## 🔍 Testing Checklist

- [ ] Create a build habit (simple, moderate, high)
- [ ] Create a reduce habit (distraction, compulsive)
- [ ] Check in "Done" for multiple days
- [ ] Skip a day → See neutral message
- [ ] Skip two consecutive days → See gentle warning
- [ ] View progress at 7 days, 30 days
- [ ] Edit target days
- [ ] Delete a habit
- [ ] Close and reopen app → Data persists
- [ ] Test with 0 habits, 1 habit, 10 habits
- [ ] Test midnight date transitions

---

## 📚 References

- Behavioral science: Habit formation typically takes 21-254 days (Lally et al., 2009)
- "Never Miss Twice" concept: James Clear, Atomic Habits
- Progress over perfection: BJ Fogg, Tiny Habits

---

**Last Updated:** January 15, 2026  
**Version:** 1.0  
**Status:** Ready for implementation
