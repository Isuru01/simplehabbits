/**
 * Habit Templates
 * Pre-configured habit suggestions for quick creation
 */

import type { HabitCategory, HabitType } from '@/types/habit';

export interface HabitTemplate {
  id: string;
  name: string;
  type: HabitType;
  category: HabitCategory;
  icon: string;
  description: string;
  tags: string[];
  targetDays?: number;
}

export const HABIT_TEMPLATES: HabitTemplate[] = [
  // Health & Fitness - Build
  {
    id: 'workout-morning',
    name: 'Morning Workout',
    type: 'build',
    category: 'moderate',
    icon: '🏃',
    description: '30 minutes of exercise to start your day with energy',
    tags: ['health', 'fitness', 'morning'],
    targetDays: 67,
  },
  {
    id: 'drink-water',
    name: 'Drink 8 Glasses of Water',
    type: 'build',
    category: 'simple',
    icon: '💧',
    description: 'Stay hydrated throughout the day',
    tags: ['health', 'wellness'],
    targetDays: 25,
  },
  {
    id: 'walk-10k',
    name: '10,000 Steps Daily',
    type: 'build',
    category: 'simple',
    icon: '👟',
    description: 'Get your steps in for better cardiovascular health',
    tags: ['health', 'fitness', 'walking'],
    targetDays: 25,
  },
  {
    id: 'stretch',
    name: 'Morning Stretch',
    type: 'build',
    category: 'simple',
    icon: '🧘',
    description: '10 minutes of stretching to improve flexibility',
    tags: ['health', 'wellness', 'morning'],
    targetDays: 21,
  },
  
  // Mindfulness - Build
  {
    id: 'meditate',
    name: 'Daily Meditation',
    type: 'build',
    category: 'moderate',
    icon: '🧘‍♀️',
    description: '15 minutes of mindfulness to reduce stress',
    tags: ['mindfulness', 'mental-health', 'wellness'],
    targetDays: 67,
  },
  {
    id: 'journal',
    name: 'Evening Journal',
    type: 'build',
    category: 'simple',
    icon: '📔',
    description: 'Reflect on your day and organize thoughts',
    tags: ['mindfulness', 'writing', 'evening'],
    targetDays: 25,
  },
  {
    id: 'gratitude',
    name: 'Gratitude Practice',
    type: 'build',
    category: 'simple',
    icon: '🙏',
    description: 'Write 3 things you\'re grateful for each day',
    tags: ['mindfulness', 'positive', 'mental-health'],
    targetDays: 21,
  },
  
  // Productivity - Build
  {
    id: 'deep-work',
    name: 'Deep Work Session',
    type: 'build',
    category: 'high',
    icon: '💼',
    description: '2 hours of focused, distraction-free work',
    tags: ['productivity', 'focus', 'work'],
    targetDays: 105,
  },
  {
    id: 'inbox-zero',
    name: 'Inbox Zero',
    type: 'build',
    category: 'moderate',
    icon: '📧',
    description: 'Process all emails and reach inbox zero daily',
    tags: ['productivity', 'email', 'organization'],
    targetDays: 67,
  },
  {
    id: 'todo-review',
    name: 'Daily Todo Review',
    type: 'build',
    category: 'simple',
    icon: '✅',
    description: 'Review and plan your tasks for the day',
    tags: ['productivity', 'planning', 'organization'],
    targetDays: 21,
  },
  
  // Learning - Build
  {
    id: 'read-pages',
    name: 'Read 20 Pages',
    type: 'build',
    category: 'moderate',
    icon: '📚',
    description: 'Daily reading to expand knowledge and vocabulary',
    tags: ['learning', 'reading', 'education'],
    targetDays: 67,
  },
  {
    id: 'language-practice',
    name: 'Language Practice',
    type: 'build',
    category: 'moderate',
    icon: '🗣️',
    description: '30 minutes learning a new language',
    tags: ['learning', 'language', 'education'],
    targetDays: 75,
  },
  {
    id: 'instrument-practice',
    name: 'Practice Instrument',
    type: 'build',
    category: 'high',
    icon: '🎸',
    description: '45 minutes of focused practice',
    tags: ['learning', 'music', 'skill'],
    targetDays: 105,
  },
  
  // Sleep & Evening - Build
  {
    id: 'sleep-schedule',
    name: 'Consistent Bedtime',
    type: 'build',
    category: 'moderate',
    icon: '🌙',
    description: 'Go to bed at the same time every night',
    tags: ['health', 'sleep', 'evening'],
    targetDays: 67,
  },
  {
    id: 'no-screens-before-bed',
    name: 'No Screens Before Bed',
    type: 'reduce',
    category: 'distraction',
    icon: '📵',
    description: 'Avoid screens 1 hour before bedtime',
    tags: ['sleep', 'digital-wellness', 'evening'],
    targetDays: 45,
  },
  
  // Reduce Distractions
  {
    id: 'limit-social-media',
    name: 'Limit Social Media',
    type: 'reduce',
    category: 'distraction',
    icon: '📱',
    description: 'No social media before 10am',
    tags: ['digital-wellness', 'focus', 'productivity'],
    targetDays: 45,
  },
  {
    id: 'no-phone-meetings',
    name: 'No Phone During Meetings',
    type: 'reduce',
    category: 'distraction',
    icon: '🚫',
    description: 'Stay present in meetings and conversations',
    tags: ['focus', 'respect', 'work'],
    targetDays: 45,
  },
  {
    id: 'limit-news',
    name: 'Limit News Consumption',
    type: 'reduce',
    category: 'distraction',
    icon: '📰',
    description: 'Check news only once per day',
    tags: ['mental-health', 'focus', 'digital-wellness'],
    targetDays: 45,
  },
  
  // Reduce Compulsive
  {
    id: 'skip-late-snack',
    name: 'Skip Late Night Snacking',
    type: 'reduce',
    category: 'compulsive',
    icon: '🍪',
    description: 'No eating after 8pm',
    tags: ['health', 'nutrition', 'evening'],
    targetDays: 75,
  },
  {
    id: 'reduce-coffee',
    name: 'Limit Coffee',
    type: 'reduce',
    category: 'compulsive',
    icon: '☕',
    description: 'Maximum 2 cups per day, none after 2pm',
    tags: ['health', 'caffeine', 'sleep'],
    targetDays: 75,
  },
  {
    id: 'stop-nail-biting',
    name: 'Stop Nail Biting',
    type: 'reduce',
    category: 'compulsive',
    icon: '💅',
    description: 'Break the nail-biting habit for better nail health',
    tags: ['health', 'self-care', 'compulsive'],
    targetDays: 75,
  },
];

// Get templates by category
export function getTemplatesByTag(tag: string): HabitTemplate[] {
  return HABIT_TEMPLATES.filter((t) => t.tags.includes(tag));
}

// Get all unique tags
export function getAllTags(): string[] {
  const tags = new Set<string>();
  HABIT_TEMPLATES.forEach((t) => t.tags.forEach((tag) => tags.add(tag)));
  return Array.from(tags).sort();
}

// Search templates
export function searchTemplates(query: string): HabitTemplate[] {
  const lowerQuery = query.toLowerCase();
  return HABIT_TEMPLATES.filter(
    (t) =>
      t.name.toLowerCase().includes(lowerQuery) ||
      t.description.toLowerCase().includes(lowerQuery) ||
      t.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
  );
}
