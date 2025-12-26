import React, { useState, useRef, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { WebView } from "react-native-webview";
import { useMutation } from "@tanstack/react-query";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Card } from "@/components/Card";
import { QuickInsertBar } from "@/components/QuickInsertBar";
import { CodeEditor } from "@/components/CodeEditor";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useTheme } from "@/hooks/useTheme";
import { Colors, Spacing, BorderRadius, Typography } from "@/constants/theme";
import { apiRequest } from "@/lib/query-client";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const STRUDEL_REPL_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script src="https://unpkg.com/@strudel/repl@latest"></script>
  <style>
    body { margin: 0; padding: 0; background: #121212; }
    #editor { display: none; }
  </style>
</head>
<body>
  <script type="module">
    import { initStrudel } from "https://unpkg.com/@strudel/repl@latest";
    
    const { evaluate, stop } = await initStrudel();
    
    window.strudelEvaluate = async (code) => {
      try {
        await evaluate(code);
        window.ReactNativeWebView?.postMessage(JSON.stringify({ type: 'playing' }));
      } catch (e) {
        window.ReactNativeWebView?.postMessage(JSON.stringify({ type: 'error', message: e.message }));
      }
    };
    
    window.strudelStop = () => {
      stop();
      window.ReactNativeWebView?.postMessage(JSON.stringify({ type: 'stopped' }));
    };
    
    window.ReactNativeWebView?.postMessage(JSON.stringify({ type: 'ready' }));
  </script>
</body>
</html>
`;

export default function SimpleModeScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();
  const webViewRef = useRef<WebView>(null);

  const [prompt, setPrompt] = useState("");
  const [code, setCode] = useState('// Type a prompt and tap Generate\n// Example: "funky drum beat"\ns("bd sd bd sd")');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isWebViewReady, setIsWebViewReady] = useState(false);

  const generateMutation = useMutation({
    mutationFn: async (promptText: string) => {
      const response = await apiRequest("POST", "/api/generate", { prompt: promptText });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.code) {
        setCode(data.code);
      }
    },
  });

  const handleGenerate = useCallback(() => {
    if (prompt.trim()) {
      generateMutation.mutate(prompt.trim());
    }
  }, [prompt, generateMutation]);

  const handleQuickInsert = useCallback((pattern: string) => {
    setCode((prev) => {
      if (prev.startsWith("//")) {
        return pattern;
      }
      return prev + "\n" + pattern;
    });
  }, []);

  const evaluateCode = useCallback(() => {
    if (webViewRef.current && isWebViewReady) {
      const escapedCode = code.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
      webViewRef.current.injectJavaScript(`window.strudelEvaluate(\`${escapedCode}\`); true;`);
    }
  }, [code, isWebViewReady]);

  const stopPlayback = useCallback(() => {
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript("window.strudelStop(); true;");
    }
  }, []);

  const togglePlayback = useCallback(() => {
    if (isPlaying) {
      stopPlayback();
      setIsPlaying(false);
    } else {
      evaluateCode();
      setIsPlaying(true);
    }
  }, [isPlaying, evaluateCode, stopPlayback]);

  const handleWebViewMessage = useCallback((event: { nativeEvent: { data: string } }) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      if (message.type === "ready") {
        setIsWebViewReady(true);
      } else if (message.type === "stopped") {
        setIsPlaying(false);
      } else if (message.type === "error") {
        setIsPlaying(false);
      }
    } catch (e) {
      // Ignore parse errors
    }
  }, []);

  const openSettings = useCallback(() => {
    navigation.navigate("Settings");
  }, [navigation]);

  const openTutorial = useCallback(() => {
    navigation.navigate("Tutorial");
  }, [navigation]);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <HeaderTitle title="Strudel AI" />
        <Pressable
          onPress={openSettings}
          style={({ pressed }) => [
            styles.headerButton,
            pressed && styles.headerButtonPressed,
          ]}
        >
          <Feather name="settings" size={24} color={theme.text} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: tabBarHeight + Spacing.xl + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.promptCard}>
          <ThemedText style={styles.sectionLabel}>AI Prompt</ThemedText>
          <TextInput
            style={[styles.promptInput, { color: theme.text }]}
            placeholder="Describe the music you want..."
            placeholderTextColor={theme.textSecondary}
            value={prompt}
            onChangeText={setPrompt}
            multiline
            maxLength={500}
          />
          <Pressable
            onPress={handleGenerate}
            disabled={generateMutation.isPending || !prompt.trim()}
            style={({ pressed }) => [
              styles.generateButton,
              { backgroundColor: theme.previewAccent },
              pressed && styles.buttonPressed,
              (generateMutation.isPending || !prompt.trim()) && styles.buttonDisabled,
            ]}
          >
            {generateMutation.isPending ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Feather name="zap" size={20} color="#fff" />
                <ThemedText style={styles.generateButtonText}>Generate</ThemedText>
              </>
            )}
          </Pressable>
        </Card>

        <Card style={styles.editorCard}>
          <View style={styles.editorHeader}>
            <ThemedText style={styles.sectionLabel}>Code Editor</ThemedText>
            <Pressable
              onPress={openTutorial}
              style={({ pressed }) => [
                styles.tutorialButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Feather name="help-circle" size={18} color={theme.textSecondary} />
              <ThemedText style={styles.tutorialButtonText}>Tutorial</ThemedText>
            </Pressable>
          </View>
          <CodeEditor
            value={code}
            onChangeText={setCode}
            accentColor={theme.previewAccent}
          />
        </Card>

        <View style={styles.quickInsertSection}>
          <ThemedText style={styles.sectionLabel}>Quick Insert</ThemedText>
          <QuickInsertBar onInsert={handleQuickInsert} />
        </View>
      </ScrollView>

      <Pressable
        onPress={togglePlayback}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: isPlaying ? theme.masterAccent : theme.previewAccent,
            bottom: tabBarHeight + Spacing.lg,
          },
          pressed && styles.fabPressed,
        ]}
      >
        <Feather name={isPlaying ? "stop-circle" : "play"} size={28} color="#fff" />
      </Pressable>

      {Platform.OS === "web" ? (
        <View style={styles.webFallback}>
          <ThemedText style={styles.webFallbackText}>
            Audio playback works best in Expo Go
          </ThemedText>
        </View>
      ) : (
        <WebView
          ref={webViewRef}
          source={{ html: STRUDEL_REPL_HTML }}
          style={styles.hiddenWebView}
          javaScriptEnabled
          domStorageEnabled
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
          onMessage={handleWebViewMessage}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundRoot,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerButton: {
    width: Spacing.touchTarget,
    height: Spacing.touchTarget,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: BorderRadius.full,
  },
  headerButtonPressed: {
    opacity: 0.7,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
  },
  promptCard: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  sectionLabel: {
    ...Typography.caption,
    color: Colors.dark.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  promptInput: {
    ...Typography.body,
    minHeight: 60,
    maxHeight: 100,
    textAlignVertical: "top",
    padding: Spacing.sm,
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.sm,
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    height: Spacing.buttonHeight,
    borderRadius: BorderRadius.sm,
  },
  generateButtonText: {
    ...Typography.body,
    fontWeight: "600",
    color: "#fff",
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  editorCard: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  editorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tutorialButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    padding: Spacing.xs,
  },
  tutorialButtonText: {
    ...Typography.small,
    color: Colors.dark.textSecondary,
  },
  quickInsertSection: {
    gap: Spacing.sm,
  },
  fab: {
    position: "absolute",
    right: Spacing.md,
    width: Spacing.fabSize,
    height: Spacing.fabSize,
    borderRadius: Spacing.fabSize / 2,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabPressed: {
    transform: [{ scale: 0.92 }],
  },
  hiddenWebView: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
  },
  webFallback: {
    position: "absolute",
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  webFallbackText: {
    ...Typography.small,
    color: Colors.dark.textDisabled,
  },
});
