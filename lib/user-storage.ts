import { UserProfile } from "@/types/user";
import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_PROFILE_KEY = "@simple_habits_user_profile";

export const userStorage = {
  async getProfile(): Promise<UserProfile | null> {
    try {
      const data = await AsyncStorage.getItem(USER_PROFILE_KEY);
      const profile = data ? JSON.parse(data) : null;
      console.log("[UserStorage] getProfile:", profile);
      return profile;
    } catch (error) {
      console.error("Error getting user profile:", error);
      return null;
    }
  },

  async saveProfile(profile: UserProfile): Promise<void> {
    try {
      console.log("[UserStorage] saveProfile:", profile);
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
      console.log("[UserStorage] Profile saved successfully");
    } catch (error) {
      console.error("Error saving user profile:", error);
    }
  },

  async updateProfile(updates: Partial<UserProfile>): Promise<void> {
    try {
      const current = await this.getProfile();
      if (current) {
        const updated = { ...current, ...updates };
        await this.saveProfile(updated);
      }
    } catch (error) {
      console.error("Error updating user profile:", error);
    }
  },

  async completeOnboarding(
    name: string,
    goals: string[],
  ): Promise<UserProfile> {
    console.log("[UserStorage] completeOnboarding called with:", {
      name,
      goals,
    });
    const profile: UserProfile = {
      id: Date.now().toString(),
      name,
      goals,
      onboardingCompleted: true,
      createdAt: new Date().toISOString(),
    };
    await this.saveProfile(profile);
    console.log(
      "[UserStorage] Onboarding completed, profile created:",
      profile,
    );
    return profile;
  },

  async clearProfile(): Promise<void> {
    try {
      await AsyncStorage.removeItem(USER_PROFILE_KEY);
    } catch (error) {
      console.error("Error clearing user profile:", error);
    }
  },
};
