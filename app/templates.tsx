/**
 * Browse Habit Templates Screen
 * Quick-start habits from predefined templates
 */

import { EmptyState } from "@/components/ui/empty-state";
import {
  HABIT_TEMPLATES,
  searchTemplates,
  type HabitTemplate,
} from "@/constants/templates";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TemplatesScreen() {
  const router = useRouter();
  const { colors, isDark } = useThemeColors();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTemplates = searchQuery
    ? searchTemplates(searchQuery)
    : HABIT_TEMPLATES;

  const styles = createStyles(colors);

  const handleUseTemplate = (template: HabitTemplate) => {
    // Navigate to create-habit with template data as params
    router.push({
      pathname: "/create-habit",
      params: {
        templateId: template.id,
        name: template.name,
        type: template.type,
        category: template.category,
        targetDays: template.targetDays?.toString(),
      },
    } as any);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Enhanced Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <View style={styles.headerContent}>
          <View style={styles.titleSection}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Habit Templates
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {HABIT_TEMPLATES.length} proven patterns to get started
            </Text>
          </View>

          {/* Category Count Badge */}
          <View
            style={[styles.badge, { backgroundColor: colors.primary + "15" }]}
          >
            <Ionicons name="library" size={16} color={colors.primary} />
            <Text style={[styles.badgeText, { color: colors.primary }]}>
              {filteredTemplates.length}
            </Text>
          </View>
        </View>

        {/* Search Bar */}
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="search" size={20} color={colors.textSecondary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search templates..."
            placeholderTextColor={colors.textTertiary}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")}>
              <Ionicons
                name="close-circle"
                size={20}
                color={colors.textSecondary}
              />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {filteredTemplates.length === 0 ? (
          <EmptyState
            icon="🔍"
            title="No templates found"
            description="Try a different search term"
          />
        ) : (
          <>
            {filteredTemplates.map((template) => (
              <Pressable
                key={template.id}
                onPress={() => handleUseTemplate(template)}
                style={({ pressed }) => [
                  styles.templateCard,
                  pressed && styles.templateCardPressed,
                ]}
              >
                <View style={styles.templateHeader}>
                  <Text style={styles.templateIcon}>{template.icon}</Text>
                  <View style={styles.templateInfo}>
                    <Text style={styles.templateName}>{template.name}</Text>
                    <Text style={styles.templateDescription}>
                      {template.description}
                    </Text>
                  </View>
                </View>

                <View style={styles.templateFooter}>
                  <View style={styles.tags}>
                    <View
                      style={[
                        styles.typeBadge,
                        template.type === "build"
                          ? styles.typeBadgeBuild
                          : styles.typeBadgeReduce,
                      ]}
                    >
                      <Text
                        style={[
                          styles.typeBadgeText,
                          template.type === "build"
                            ? styles.typeBadgeTextBuild
                            : styles.typeBadgeTextReduce,
                        ]}
                      >
                        {template.type === "build" ? "Build" : "Reduce"}
                      </Text>
                    </View>
                    {template.targetDays && (
                      <View style={styles.daysBadge}>
                        <Ionicons
                          name="calendar-outline"
                          size={12}
                          color={colors.textSecondary}
                        />
                        <Text
                          style={[
                            styles.targetDaysText,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {template.targetDays}d
                        </Text>
                      </View>
                    )}
                  </View>
                  <View
                    style={[
                      styles.useButtonContent,
                      { backgroundColor: colors.primary + "15" },
                    ]}
                  >
                    <Text
                      style={[styles.useButtonText, { color: colors.primary }]}
                    >
                      Use
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={14}
                      color={colors.primary}
                    />
                  </View>
                </View>
              </Pressable>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 16,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 2,
    },
    headerContent: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 16,
    },
    titleSection: {
      flex: 1,
    },
    headerTitle: {
      fontSize: 26,
      fontWeight: "bold",
      marginBottom: 4,
      letterSpacing: -0.5,
    },
    subtitle: {
      fontSize: 13,
      lineHeight: 18,
    },
    badge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
    },
    badgeText: {
      fontSize: 14,
      fontWeight: "700",
    },
    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 10,
      borderWidth: 1,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      padding: 0,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 20,
      paddingBottom: 32,
    },
    templateCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 18,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    templateCardPressed: {
      opacity: 0.8,
      transform: [{ scale: 0.98 }],
    },
    templateHeader: {
      flexDirection: "row",
      marginBottom: 14,
      alignItems: "flex-start",
    },
    templateIcon: {
      fontSize: 44,
      marginRight: 14,
      lineHeight: 44,
    },
    templateInfo: {
      flex: 1,
      gap: 4,
    },
    templateName: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
      letterSpacing: -0.3,
      lineHeight: 22,
    },
    templateDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    templateFooter: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border + "40",
    },
    tags: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      flex: 1,
    },
    typeBadge: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 10,
    },
    typeBadgeBuild: {
      backgroundColor: colors.buildLight,
    },
    typeBadgeReduce: {
      backgroundColor: colors.reduceLight,
    },
    typeBadgeText: {
      fontSize: 11,
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    typeBadgeTextBuild: {
      color: colors.build,
    },
    typeBadgeTextReduce: {
      color: colors.reduce,
    },
    daysBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    targetDaysText: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textSecondary,
    },
    useButtonContent: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: colors.primary + "15",
    },
    useButtonText: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.primary,
    },
    pressed: {
      opacity: 0.5,
    },
  });
}
