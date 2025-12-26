import React from "react";
import { View, StyleSheet, TextInput, ScrollView } from "react-native";

import { Colors, Spacing, BorderRadius, Typography, Fonts } from "@/constants/theme";

interface CodeEditorProps {
  value: string;
  onChangeText: (text: string) => void;
  accentColor?: string;
  compact?: boolean;
}

export function CodeEditor({
  value,
  onChangeText,
  accentColor = Colors.dark.previewAccent,
  compact = false,
}: CodeEditorProps) {
  const lines = value.split("\n");
  const lineNumbers = lines.map((_, i) => i + 1).join("\n");

  return (
    <View
      style={[
        styles.container,
        { borderColor: accentColor },
        compact && styles.containerCompact,
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.lineNumbers}>
          {lines.map((_, index) => (
            <View key={index} style={styles.lineNumberRow}>
              <TextInput
                style={styles.lineNumberText}
                value={String(index + 1)}
                editable={false}
              />
            </View>
          ))}
        </View>
        <TextInput
          style={[styles.codeInput, compact && styles.codeInputCompact]}
          value={value}
          onChangeText={onChangeText}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          textAlignVertical="top"
          selectionColor={accentColor + "80"}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    minHeight: 200,
    overflow: "hidden",
  },
  containerCompact: {
    minHeight: 100,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexDirection: "row",
    minWidth: "100%",
  },
  lineNumbers: {
    backgroundColor: Colors.dark.backgroundTertiary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    minWidth: 40,
    alignItems: "flex-end",
  },
  lineNumberRow: {
    height: 20,
    justifyContent: "center",
  },
  lineNumberText: {
    ...Typography.code,
    fontFamily: Fonts.mono,
    color: Colors.dark.textDisabled,
    fontSize: 13,
    padding: 0,
    margin: 0,
    textAlign: "right",
  },
  codeInput: {
    flex: 1,
    ...Typography.code,
    fontFamily: Fonts.mono,
    color: Colors.dark.codeFunction,
    padding: Spacing.sm,
    minHeight: 180,
    textAlignVertical: "top",
  },
  codeInputCompact: {
    minHeight: 80,
  },
});
