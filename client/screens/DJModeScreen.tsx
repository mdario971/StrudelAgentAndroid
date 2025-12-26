import React, { useState, useRef, useCallback } from "react";
import {
  View,
  StyleSheet,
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
import Slider from "@react-native-community/slider";
import { useMutation } from "@tanstack/react-query";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { CodeEditor } from "@/components/CodeEditor";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useTheme } from "@/hooks/useTheme";
import { Colors, Spacing, BorderRadius, Typography } from "@/constants/theme";
import { apiRequest } from "@/lib/query-client";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const STRUDEL_DJ_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script src="https://unpkg.com/@strudel/repl@latest"></script>
  <style>
    body { margin: 0; padding: 0; background: #121212; }
  </style>
</head>
<body>
  <script type="module">
    import { initStrudel } from "https://unpkg.com/@strudel/repl@latest";
    
    let previewInstance = null;
    let masterInstance = null;
    let previewGain = 0.5;
    let masterGain = 0.5;
    
    const { evaluate, stop } = await initStrudel();
    
    window.evaluatePreview = async (code) => {
      try {
        const gainCode = code + '.gain(' + previewGain + ')';
        await evaluate(gainCode);
        window.ReactNativeWebView?.postMessage(JSON.stringify({ type: 'previewPlaying' }));
      } catch (e) {
        window.ReactNativeWebView?.postMessage(JSON.stringify({ type: 'error', channel: 'preview', message: e.message }));
      }
    };
    
    window.evaluateMaster = async (code) => {
      try {
        const gainCode = code + '.gain(' + masterGain + ')';
        await evaluate(gainCode);
        window.ReactNativeWebView?.postMessage(JSON.stringify({ type: 'masterPlaying' }));
      } catch (e) {
        window.ReactNativeWebView?.postMessage(JSON.stringify({ type: 'error', channel: 'master', message: e.message }));
      }
    };
    
    window.stopAll = () => {
      stop();
      window.ReactNativeWebView?.postMessage(JSON.stringify({ type: 'stopped' }));
    };
    
    window.setCrossfade = (value) => {
      previewGain = 1 - value;
      masterGain = value;
    };
    
    window.ReactNativeWebView?.postMessage(JSON.stringify({ type: 'ready' }));
  </script>
</body>
</html>
`;

export default function DJModeScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp>();
  const webViewRef = useRef<WebView>(null);

  const [prompt, setPrompt] = useState("");
  const [targetChannel, setTargetChannel] = useState<"preview" | "master">("preview");
  const [previewCode, setPreviewCode] = useState('// Preview channel\ns("hh*8").gain(0.3)');
  const [masterCode, setMasterCode] = useState('// Master channel\ns("bd sd bd sd")');
  const [crossfade, setCrossfade] = useState(0.5);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isWebViewReady, setIsWebViewReady] = useState(false);

  const generateMutation = useMutation({
    mutationFn: async (promptText: string) => {
      const response = await apiRequest("POST", "/api/generate", { prompt: promptText });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.code) {
        if (targetChannel === "preview") {
          setPreviewCode(data.code);
        } else {
          setMasterCode(data.code);
        }
      }
    },
  });

  const handleGenerate = useCallback(() => {
    if (prompt.trim()) {
      generateMutation.mutate(prompt.trim());
    }
  }, [prompt, generateMutation]);

  const sendToMaster = useCallback(() => {
    setMasterCode(previewCode);
  }, [previewCode]);

  const handleCrossfadeChange = useCallback((value: number) => {
    setCrossfade(value);
    if (webViewRef.current && isWebViewReady) {
      webViewRef.current.injectJavaScript(`window.setCrossfade(${value}); true;`);
    }
  }, [isWebViewReady]);

  const evaluateBothChannels = useCallback(() => {
    if (webViewRef.current && isWebViewReady) {
      const escapedPreview = previewCode.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
      const escapedMaster = masterCode.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$/g, "\\$");
      const combinedCode = `stack(${escapedPreview}, ${escapedMaster})`;
      webViewRef.current.injectJavaScript(`window.evaluateMaster(\`${combinedCode}\`); true;`);
    }
  }, [previewCode, masterCode, isWebViewReady]);

  const stopPlayback = useCallback(() => {
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript("window.stopAll(); true;");
    }
  }, []);

  const togglePlayback = useCallback(() => {
    if (isPlaying) {
      stopPlayback();
      setIsPlaying(false);
    } else {
      evaluateBothChannels();
      setIsPlaying(true);
    }
  }, [isPlaying, evaluateBothChannels, stopPlayback]);

  const handleWebViewMessage = useCallback((event: { nativeEvent: { data: string } }) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      if (message.type === "ready") {
        setIsWebViewReady(true);
      } else if (message.type === "stopped") {
        setIsPlaying(false);
      }
    } catch (e) {
      // Ignore parse errors
    }
  }, []);

  const openSettings = useCallback(() => {
    navigation.navigate("Settings");
  }, [navigation]);

  const previewOpacity = 1 - crossfade * 0.5;
  const masterOpacity = 0.5 + crossfade * 0.5;

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <HeaderTitle title="DJ Mode" />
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

      <View style={[styles.content, { paddingBottom: tabBarHeight + Spacing.md }]}>
        <View style={styles.promptRow}>
          <TextInput
            style={[styles.promptInput, { color: theme.text }]}
            placeholder="Describe the music..."
            placeholderTextColor={theme.textSecondary}
            value={prompt}
            onChangeText={setPrompt}
          />
          <View style={styles.channelToggle}>
            <Pressable
              onPress={() => setTargetChannel("preview")}
              style={[
                styles.channelButton,
                targetChannel === "preview" && {
                  backgroundColor: theme.previewAccent,
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.channelButtonText,
                  targetChannel === "preview" && { color: "#fff" },
                ]}
              >
                P
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={() => setTargetChannel("master")}
              style={[
                styles.channelButton,
                targetChannel === "master" && {
                  backgroundColor: theme.masterAccent,
                },
              ]}
            >
              <ThemedText
                style={[
                  styles.channelButtonText,
                  targetChannel === "master" && { color: "#fff" },
                ]}
              >
                M
              </ThemedText>
            </Pressable>
          </View>
          <Pressable
            onPress={handleGenerate}
            disabled={generateMutation.isPending || !prompt.trim()}
            style={({ pressed }) => [
              styles.generateBtn,
              { backgroundColor: theme.previewAccent },
              pressed && styles.buttonPressed,
              (generateMutation.isPending || !prompt.trim()) && styles.buttonDisabled,
            ]}
          >
            {generateMutation.isPending ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Feather name="zap" size={20} color="#fff" />
            )}
          </Pressable>
        </View>

        <View style={[styles.channelCard, { opacity: previewOpacity }]}>
          <View style={styles.channelHeader}>
            <View style={[styles.channelIndicator, { backgroundColor: theme.previewAccent }]} />
            <ThemedText style={[styles.channelLabel, { color: theme.previewAccent }]}>
              PREVIEW
            </ThemedText>
          </View>
          <CodeEditor
            value={previewCode}
            onChangeText={setPreviewCode}
            accentColor={theme.previewAccent}
            compact
          />
        </View>

        <View style={styles.crossfaderSection}>
          <View style={styles.crossfaderLabels}>
            <ThemedText style={[styles.crossfaderLabel, { color: theme.previewAccent }]}>
              PREVIEW
            </ThemedText>
            <ThemedText style={styles.crossfaderRatio}>
              {Math.round((1 - crossfade) * 100)}% / {Math.round(crossfade * 100)}%
            </ThemedText>
            <ThemedText style={[styles.crossfaderLabel, { color: theme.masterAccent }]}>
              MASTER
            </ThemedText>
          </View>
          <Slider
            style={styles.crossfader}
            minimumValue={0}
            maximumValue={1}
            value={crossfade}
            onValueChange={handleCrossfadeChange}
            minimumTrackTintColor={theme.previewAccent}
            maximumTrackTintColor={theme.masterAccent}
            thumbTintColor="#fff"
          />
          <Pressable
            onPress={sendToMaster}
            style={({ pressed }) => [
              styles.sendToMasterBtn,
              { backgroundColor: theme.masterAccent },
              pressed && styles.buttonPressed,
            ]}
          >
            <Feather name="arrow-down" size={18} color="#fff" />
            <ThemedText style={styles.sendToMasterText}>Send to Master</ThemedText>
          </Pressable>
        </View>

        <View style={[styles.channelCard, { opacity: masterOpacity }]}>
          <View style={styles.channelHeader}>
            <View style={[styles.channelIndicator, { backgroundColor: theme.masterAccent }]} />
            <ThemedText style={[styles.channelLabel, { color: theme.masterAccent }]}>
              MASTER
            </ThemedText>
          </View>
          <CodeEditor
            value={masterCode}
            onChangeText={setMasterCode}
            accentColor={theme.masterAccent}
            compact
          />
        </View>
      </View>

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

      {Platform.OS !== "web" && (
        <WebView
          ref={webViewRef}
          source={{ html: STRUDEL_DJ_HTML }}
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
  content: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  promptRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    alignItems: "center",
  },
  promptInput: {
    flex: 1,
    ...Typography.body,
    height: Spacing.inputHeight,
    paddingHorizontal: Spacing.sm,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.sm,
  },
  channelToggle: {
    flexDirection: "row",
    gap: 2,
  },
  channelButton: {
    width: 36,
    height: Spacing.inputHeight,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.backgroundSecondary,
    borderRadius: BorderRadius.xs,
  },
  channelButtonText: {
    ...Typography.body,
    fontWeight: "700",
    color: Colors.dark.textSecondary,
  },
  generateBtn: {
    width: Spacing.inputHeight,
    height: Spacing.inputHeight,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: BorderRadius.sm,
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  channelCard: {
    flex: 1,
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    gap: Spacing.xs,
  },
  channelHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  channelIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  channelLabel: {
    ...Typography.caption,
    letterSpacing: 1,
  },
  crossfaderSection: {
    backgroundColor: Colors.dark.backgroundDefault,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  crossfaderLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  crossfaderLabel: {
    ...Typography.caption,
    letterSpacing: 1,
  },
  crossfaderRatio: {
    ...Typography.small,
    color: Colors.dark.textSecondary,
  },
  crossfader: {
    width: "100%",
    height: 40,
  },
  sendToMasterBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
  },
  sendToMasterText: {
    ...Typography.body,
    fontWeight: "600",
    color: "#fff",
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
});
