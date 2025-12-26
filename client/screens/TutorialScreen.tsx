import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Card } from "@/components/Card";
import { Colors, Spacing, BorderRadius, Typography, Fonts } from "@/constants/theme";

interface TutorialSection {
  title: string;
  content: string;
  examples: string[];
}

const TUTORIAL_SECTIONS: TutorialSection[] = [
  {
    title: "Playing Samples",
    content: "Use s() to play drum samples. Common sounds: bd (kick), sd (snare), hh (hihat), cp (clap), oh (open hat).",
    examples: [
      's("bd sd bd sd")',
      's("hh*8")',
      's("bd cp bd [sd cp]")',
    ],
  },
  {
    title: "Playing Notes",
    content: "Use note() to play melodies with different synth sounds: sine, triangle, sawtooth, square.",
    examples: [
      'note("c4 e4 g4 c5").sound("sawtooth")',
      'note("a3 c4 e4").sound("sine")',
      'note("<c3 g3 a3 f3>").sound("square")',
    ],
  },
  {
    title: "Rhythm & Timing",
    content: "Control tempo with .slow() and .fast(). Use * for repetition and ~ for rests.",
    examples: [
      's("bd sd").slow(2)',
      's("hh*16").fast(2)',
      's("bd ~ sd ~")',
    ],
  },
  {
    title: "Effects",
    content: "Add audio effects: .gain() for volume, .room() for reverb, .lpf() for low-pass filter, .delay() for echo.",
    examples: [
      's("bd sd").gain(0.5)',
      's("cp*4").room(0.8)',
      'note("c2").sound("sawtooth").lpf(400)',
      's("hh*8").delay(0.5)',
    ],
  },
  {
    title: "Layering",
    content: "Use stack() to play multiple patterns simultaneously.",
    examples: [
      'stack(\n  s("bd sd bd sd"),\n  s("hh*8").gain(0.3),\n  note("c2").sound("sawtooth").lpf(300)\n)',
    ],
  },
  {
    title: "Modulation",
    content: "Use sine, rand, and other functions for dynamic changes.",
    examples: [
      'note("c4").sound("sawtooth").lpf(sine.range(200, 2000))',
      's("hh*8").gain(rand.range(0.2, 0.8))',
    ],
  },
];

function TutorialAccordion({ section }: { section: TutorialSection }) {
  const [expanded, setExpanded] = useState(false);

  const toggle = useCallback(() => {
    setExpanded((prev) => !prev);
  }, []);

  return (
    <Card style={styles.accordionCard}>
      <Pressable
        onPress={toggle}
        style={({ pressed }) => [
          styles.accordionHeader,
          pressed && styles.accordionHeaderPressed,
        ]}
      >
        <ThemedText style={styles.accordionTitle}>{section.title}</ThemedText>
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={Colors.dark.textSecondary}
        />
      </Pressable>
      {expanded && (
        <View style={styles.accordionContent}>
          <ThemedText style={styles.contentText}>{section.content}</ThemedText>
          {section.examples.map((example, index) => (
            <View key={index} style={styles.codeBlock}>
              <ThemedText style={styles.codeText}>{example}</ThemedText>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

export default function TutorialScreen() {
  const insets = useSafeAreaInsets();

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
        <ThemedText style={styles.introText}>
          Learn the basics of Strudel live coding. Tap each section to expand and see examples.
        </ThemedText>
        {TUTORIAL_SECTIONS.map((section, index) => (
          <TutorialAccordion key={index} section={section} />
        ))}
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
    gap: Spacing.sm,
  },
  introText: {
    ...Typography.body,
    color: Colors.dark.textSecondary,
    marginBottom: Spacing.sm,
  },
  accordionCard: {
    overflow: "hidden",
  },
  accordionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.md,
  },
  accordionHeaderPressed: {
    opacity: 0.7,
  },
  accordionTitle: {
    ...Typography.body,
    fontWeight: "600",
    color: Colors.dark.text,
  },
  accordionContent: {
    padding: Spacing.md,
    paddingTop: 0,
    gap: Spacing.sm,
  },
  contentText: {
    ...Typography.small,
    color: Colors.dark.textSecondary,
  },
  codeBlock: {
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.dark.previewAccent,
  },
  codeText: {
    ...Typography.code,
    fontFamily: Fonts.mono,
    color: Colors.dark.codeFunction,
  },
});
