/**
 * Color system with dark mode support
 * All colors should be referenced from this file
 */

export const Colors = {
  light: {
    // Backgrounds
    background: '#f9fafb',
    card: '#ffffff',
    cardSecondary: '#f9fafb',
    
    // Text
    text: '#111827',
    textSecondary: '#6b7280',
    textTertiary: '#9ca3af',
    
    // Primary
    primary: '#10b981',
    primaryLight: '#f0fdf4',
    primaryDark: '#059669',
    
    // Secondary
    secondary: '#3b82f6',
    secondaryLight: '#eff6ff',
    secondaryDark: '#2563eb',
    
    // Status Colors
    success: '#10b981',
    successLight: '#f0fdf4',
    successDark: '#166534',
    
    warning: '#eab308',
    warningLight: '#fef9c3',
    warningDark: '#854d0e',
    
    alert: '#f97316',
    alertLight: '#ffedd5',
    alertDark: '#9a3412',
    
    error: '#dc2626',
    errorLight: '#fee2e2',
    errorDark: '#991b1b',
    
    // UI Elements
    border: '#e5e7eb',
    borderLight: '#f3f4f6',
    borderDark: '#d1d5db',
    
    // Habit Type Colors
    build: '#10b981',
    buildLight: '#f0fdf4',
    reduce: '#3b82f6',
    reduceLight: '#eff6ff',
    
    // Progress Status
    done: '#10b981',
    skipped: '#fbbf24',
    pending: '#e5e7eb',
    
    // Interactive
    pressed: 'rgba(0, 0, 0, 0.05)',
    disabled: '#d1d5db',
    
    // Milestone Colors
    milestone: '#fef3c7',
    milestoneText: '#92400e',
  },
  
  dark: {
    // Backgrounds
    background: '#0f1419',
    card: '#1a1f29',
    cardSecondary: '#252b37',
    
    // Text
    text: '#f9fafb',
    textSecondary: '#9ca3af',
    textTertiary: '#6b7280',
    
    // Primary
    primary: '#10b981',
    primaryLight: '#064e3b',
    primaryDark: '#34d399',
    
    // Secondary
    secondary: '#3b82f6',
    secondaryLight: '#1e3a8a',
    secondaryDark: '#60a5fa',
    
    // Status Colors
    success: '#10b981',
    successLight: '#064e3b',
    successDark: '#6ee7b7',
    
    warning: '#eab308',
    warningLight: '#713f12',
    warningDark: '#fde047',
    
    alert: '#f97316',
    alertLight: '#7c2d12',
    alertDark: '#fdba74',
    
    error: '#dc2626',
    errorLight: '#7f1d1d',
    errorDark: '#fca5a5',
    
    // UI Elements
    border: '#2d3748',
    borderLight: '#374151',
    borderDark: '#1a202c',
    
    // Habit Type Colors
    build: '#10b981',
    buildLight: '#064e3b',
    reduce: '#3b82f6',
    reduceLight: '#1e3a8a',
    
    // Progress Status
    done: '#10b981',
    skipped: '#fbbf24',
    pending: '#4b5563',
    
    // Interactive
    pressed: 'rgba(255, 255, 255, 0.1)',
    disabled: '#4b5563',
    
    // Milestone Colors
    milestone: '#713f12',
    milestoneText: '#fde047',
  },
};

export type Theme = 'light' | 'dark' | 'system';
export type ColorScheme = 'light' | 'dark';
