import React, { useCallback } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { Colors, Spacing, BorderRadius, Typography } from "@/constants/theme";

interface Pattern {
  id: string;
  name: string;
  icon: keyof typeof Feather.glyphMap;
  code: string;
  category: "beats" | "bass" | "synth";
}

const PATTERNS: Pattern[] = [
  {
    id: "kick",
    name: "4/4 Kick",
    icon: "disc",
    code: 's("bd bd bd bd")',
    category: "beats",
  },
  {
    id: "basic-beat",
    name: "Basic Beat",
    icon: "circle",
    code: 's("bd sd bd sd")',
    category: "beats",
  },
  {
    id: "hihat",
    name: "Hi-hat",
    icon: "minus",
    code: 's("hh*8").gain(0.4)',
    category: "beats",
  },
  {
    id: "sub-bass",
    name: "Sub Bass",
    icon: "activity",
    code: 'note("c1 c1 g1 c1").sound("sine").gain(0.8)',
    category: "bass",
  },
  {
    id: "acid",
    name: "Acid",
    icon: "zap",
    code: 'note("c2 c2 g2 c2").sound("sawtooth").lpf(sine.range(200, 1200))',
    category: "bass",
  },
  {
    id: "pad",
    name: "Pad",
    icon: "layers",
    code: 'note("<c4 e4 g4> <e4 g4 b4>").sound("triangle").gain(0.4).room(0.6)',
    category: "synth",
  },
  {
    id: "arp",
    name: "Arp",
    icon: "trending-up",
    code: 'note("c4 e4 g4 c5 g4 e4").sound("sawtooth").lpf(800).fast(2)',
    category: "synth",
  },
];

interface QuickInsertBarProps {
  onInsert: (code: string) => void;
}

export function QuickInsertBar({ onInsert }: QuickInsertBarProps) {
  const handlePress = useCallback(
    (pattern: Pattern) => {
      onInsert(pattern.code);
    },
    [onInsert]
  );

  const getCategoryColor = (category: Pattern["category"]) => {
    switch (category) {
      case "beats":
        return Colors.dark.previewAccent;
      case "bass":
        return Colors.dark.masterAccent;
      case "synth":
        return Colors.dark.info;
      default:
        return Colors.dark.textSecondary;
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {PATTERNS.map((pattern) => (
        <Pressable
          key={pattern.id}
          onPress={() => handlePress(pattern)}
          style={({ pressed }) => [
            styles.patternCard,
            pressed && styles.patternCardPressed,
          ]}
        >
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: getCategoryColor(pattern.category) + "20" },
            ]}
          >
            <Feather
              name={pattern.icon}
              size={20}
              color={getCategoryColor(pattern.category)}
            />
          </View>
          <ThemedText style={styles.patternName} numberOfLines={1}>
            {pattern.name}
          </ThemedText>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingVertical: Spacing.xs,
    gap: Spacing.sm,
  },
  patternCard: {
    width: 72,
    height: 72,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    padding: Spacing.xs,
  },
  patternCardPressed: {
    transform: [{ scale: 1.05 }],
    opacity: 0.9,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  patternName: {
    ...Typography.caption,
    color: Colors.dark.text,
    textAlign: "center",
  },
});
