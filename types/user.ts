export interface UserProfile {
  id: string;
  name: string;
  goals: string[];
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface OnboardingData {
  name: string;
  goals: string[];
}

export const GOAL_OPTIONS = [
  { id: "health", label: "Improve Health", icon: "fitness", emoji: "💪" },
  {
    id: "productivity",
    label: "Be More Productive",
    icon: "rocket",
    emoji: "🚀",
  },
  {
    id: "mindfulness",
    label: "Practice Mindfulness",
    icon: "leaf",
    emoji: "🧘",
  },
  { id: "learning", label: "Learn New Skills", icon: "book", emoji: "📚" },
  {
    id: "relationships",
    label: "Build Relationships",
    icon: "heart",
    emoji: "❤️",
  },
  {
    id: "creativity",
    label: "Boost Creativity",
    icon: "color-palette",
    emoji: "🎨",
  },
  { id: "finance", label: "Manage Finances", icon: "cash", emoji: "💰" },
  { id: "wellness", label: "Mental Wellness", icon: "happy", emoji: "😊" },
] as const;
