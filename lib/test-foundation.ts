/**
 * Test file for foundation layer
 * Run this to verify core logic works correctly
 */

import { getDefaultTargetDays, getNeverMissTwiceFeedback } from './habit-logic';
import { useHabitStore } from './stores/habit-store';

/**
 * Test default target days calculation
 */
export function testTargetDays() {
  console.log('=== Testing Target Days ===\n');

  // Build habits
  const simple = getDefaultTargetDays('build', 'simple');
  console.log('Simple build:', simple);
  // Expected: { targetDays: 25, range: [21, 30] }

  const moderate = getDefaultTargetDays('build', 'moderate');
  console.log('Moderate build:', moderate);
  // Expected: { targetDays: 67, range: [60, 75] }

  const high = getDefaultTargetDays('build', 'high');
  console.log('High build:', high);
  // Expected: { targetDays: 105, range: [90, 120] }

  // Reduce habits
  const distraction = getDefaultTargetDays('reduce', 'distraction');
  console.log('Distraction reduce:', distraction);
  // Expected: { targetDays: 45, range: [30, 60] }

  const compulsive = getDefaultTargetDays('reduce', 'compulsive');
  console.log('Compulsive reduce:', compulsive);
  // Expected: { targetDays: 75, range: [60, 90] }

  console.log('\n✅ Target days test complete\n');
}

/**
 * Test "Never Miss Twice" feedback
 */
export function testNeverMissTwice() {
  console.log('=== Testing Never Miss Twice ===\n');

  const success = getNeverMissTwiceFeedback(0);
  console.log('0 misses:', success);
  // Expected: level: 'success', color: 'green'

  const warning = getNeverMissTwiceFeedback(1);
  console.log('1 miss:', warning);
  // Expected: level: 'warning', color: 'yellow'

  const alert = getNeverMissTwiceFeedback(2);
  console.log('2 misses:', alert);
  // Expected: level: 'alert', color: 'orange'

  console.log('\n✅ Never Miss Twice test complete\n');
}

/**
 * Test Zustand store operations (requires React Native environment)
 */
export async function testStore() {
  console.log('=== Testing Store ===\n');

  const store = useHabitStore.getState();

  try {
    // Test 1: Create a habit
    console.log('Creating habit...');
    const habit = await store.createHabit({
      name: 'Morning Meditation',
      type: 'build',
      category: 'moderate',
    });
    console.log('Created:', habit);

    // Test 2: Check in
    console.log('\nChecking in as done...');
    await store.checkIn(habit.id, 'done');
    console.log('Check-in complete');

    // Test 3: Get today's habits
    console.log('\nFetching today\'s habits...');
    const todayHabits = store.getTodayHabits();
    console.log('Today habits:', todayHabits);

    // Test 4: Get progress
    console.log('\nFetching progress...');
    const progress = store.getHabitProgress(habit.id);
    console.log('Progress:', progress);

    console.log('\n✅ Store test complete\n');
  } catch (error) {
    console.error('❌ Store test failed:', error);
  }
}

/**
 * Run all tests
 */
export function runAllTests() {
  testTargetDays();
  testNeverMissTwice();
  // testStore(); // Uncomment in React Native environment
}
