import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as WebBrowser from "expo-web-browser";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { Colors, Spacing, BorderRadius, Typography } from "@/constants/theme";

export default function SettingsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [displayName, setDisplayName] = useState("");
  const [defaultVolume, setDefaultVolume] = useState("80");

  const handleClearData = useCallback(() => {
    Alert.alert(
      "Clear All Data",
      "This will delete all saved snippets and preferences. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              Alert.alert("Success", "All data has been cleared.");
            } catch (error) {
              Alert.alert("Error", "Failed to clear data.");
            }
          },
        },
      ]
    );
  }, []);

  const openStrudelDocs = useCallback(async () => {
    await WebBrowser.openBrowserAsync("https://strudel.cc/");
  }, []);

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.section}>
          <ThemedText style={styles.sectionTitle}>User Preferences</ThemedText>
          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Display Name</ThemedText>
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="Enter your name"
              placeholderTextColor={theme.textSecondary}
              value={displayName}
              onChangeText={setDisplayName}
            />
          </View>
          <View style={styles.field}>
            <ThemedText style={styles.fieldLabel}>Default Volume (%)</ThemedText>
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="80"
              placeholderTextColor={theme.textSecondary}
              value={defaultVolume}
              onChangeText={setDefaultVolume}
              keyboardType="numeric"
              maxLength={3}
            />
          </View>
        </Card>

        <Card style={styles.section}>
          <ThemedText style={styles.sectionTitle}>About & Help</ThemedText>
          <Pressable
            onPress={openStrudelDocs}
            style={({ pressed }) => [
              styles.linkRow,
              pressed && styles.linkRowPressed,
            ]}
          >
            <View style={styles.linkContent}>
              <Feather name="external-link" size={20} color={theme.previewAccent} />
              <ThemedText style={styles.linkText}>Strudel Documentation</ThemedText>
            </View>
            <Feather name="chevron-right" size={20} color={theme.textSecondary} />
          </Pressable>
          <View style={styles.divider} />
          <View style={styles.aboutRow}>
            <ThemedText style={styles.aboutLabel}>Version</ThemedText>
            <ThemedText style={styles.aboutValue}>1.0.0</ThemedText>
          </View>
          <View style={styles.aboutRow}>
            <ThemedText style={styles.aboutLabel}>Powered by</ThemedText>
            <ThemedText style={styles.aboutValue}>Claude AI</ThemedText>
          </View>
        </Card>

        <Card style={[styles.section, styles.dangerSection]}>
          <ThemedText style={styles.sectionTitle}>Danger Zone</ThemedText>
          <Pressable
            onPress={handleClearData}
            style={({ pressed }) => [
              styles.dangerButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Feather name="trash-2" size={20} color="#fff" />
            <ThemedText style={styles.dangerButtonText}>Clear All Data</ThemedText>
          </Pressable>
        </Card>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  section: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.dark.text,
  },
  field: {
    gap: Spacing.xs,
  },
  fieldLabel: {
    ...Typography.small,
    color: Colors.dark.textSecondary,
  },
  input: {
    ...Typography.body,
    height: Spacing.inputHeight,
    paddingHorizontal: Spacing.sm,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.sm,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.sm,
  },
  linkRowPressed: {
    opacity: 0.7,
  },
  linkContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  linkText: {
    ...Typography.body,
    color: Colors.dark.previewAccent,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.dark.backgroundSecondary,
  },
  aboutRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  aboutLabel: {
    ...Typography.body,
    color: Colors.dark.textSecondary,
  },
  aboutValue: {
    ...Typography.body,
    color: Colors.dark.text,
  },
  dangerSection: {
    borderWidth: 1,
    borderColor: Colors.dark.error,
  },
  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    height: Spacing.buttonHeight,
    backgroundColor: Colors.dark.error,
    borderRadius: BorderRadius.sm,
  },
  dangerButtonText: {
    ...Typography.body,
    fontWeight: "600",
    color: "#fff",
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
