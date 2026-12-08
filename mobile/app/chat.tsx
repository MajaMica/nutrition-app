import { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useLanguage } from "../contexts/LanguageContext";
import { streamAnswer, ChatTurn } from "../lib/aiChat";
import { useTheme } from "../contexts/ThemeContext";
import { colors } from "../theme/tokens";
import AIAvatar from "../components/chat/AIAvatar";
import ChatBackground from "../components/chat/ChatBackground";
import TypingIndicator from "../components/chat/TypingIndicator";

const SUPPORT_PHONE = "381600000000";

type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  escalated?: boolean;
  failed?: boolean;
  errorMessage?: string;
  streaming?: boolean;
};

export default function ChatScreen() {
  const { language } = useLanguage();
  const isEn = language === "en";
  const { theme } = useTheme();
  const palette = colors[theme];
  const actionColor = theme === "dark" ? "#0D0D0D" : "#FFFFFF";
  const [inputFocused, setInputFocused] = useState(false);

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<ScrollView | null>(null);
  const lastQuestionRef = useRef<string>("");

  const t = (sr: string, en: string) => (isEn ? en : sr);

  const suggestions = [
    t("Šta da jedem umesto kajmaka?", "What can I eat instead of kaymak?"),
    t("Zašto mi je doručak toliki?", "Why is my breakfast that big?"),
    t("Šta su vlakna?", "What is fiber?"),
  ];

  const patch = (id: string, fn: (m: Msg) => Msg) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? fn(m) : m)));

  const runStream = useCallback(
    async (question: string, history: ChatTurn[], botId: string) => {
      const controller = new AbortController();
      abortRef.current = controller;
      setSending(true);

      try {
        const stream = streamAnswer(
          { message: question, lang: isEn ? "en" : "sr", history },
          controller.signal
        );

        for await (const event of stream) {
          if (event.type === "delta") {
            patch(botId, (m) => ({ ...m, content: m.content + event.text }));
          } else if (event.type === "escalated") {
            patch(botId, (m) => ({ ...m, escalated: true }));
          }
        }
      } catch (error) {
        const code = error instanceof Error ? error.message : "UNKNOWN";

        if (controller.signal.aborted) {
          patch(botId, (m) => ({
            ...m,
            streaming: false,
            failed: true,
          }));
        } else {
          const errorMessage =
            code === "NO_SESSION" || code === "UNAUTHORIZED"
              ? t(
                  "Sesija je istekla. Prijavi se ponovo.",
                  "Session expired. Please sign in again."
                )
              : t(
                  "Odgovor nije uspešno završen.",
                  "The response could not be completed."
                );

          patch(botId, (m) => ({
            ...m,
            errorMessage,
            failed: true,
          }));
        }
      } finally {
        patch(botId, (m) => ({ ...m, streaming: false }));
        setSending(false);
        abortRef.current = null;
      }
    },
    [isEn]
  );

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || sending) return;

      const history: ChatTurn[] = messages
        .filter((m) => !m.failed && !m.streaming && m.content.length > 0)
        .map((m) => ({ role: m.role, content: m.content }));

      const botId = `bot-${Date.now()}`;

      lastQuestionRef.current = text;
      setMessages((prev) => [
        ...prev,
        { id: `user-${Date.now()}`, role: "user", content: text },
        { id: botId, role: "assistant", content: "", streaming: true },
      ]);
      setInput("");

      void runStream(text, history, botId);
    },
    [messages, sending, runStream]
  );

  const retry = useCallback(() => {
    if (sending) return;

    let userIdx = -1;
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === "user") {
        userIdx = i;
        break;
      }
    }
    if (userIdx === -1) return;

    const question = messages[userIdx].content;
    const history: ChatTurn[] = messages
      .slice(0, userIdx)
      .filter((m) => !m.failed && !m.streaming && m.content.length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    const botId = `bot-${Date.now()}`;
    setMessages((prev) => [
      ...prev.slice(0, userIdx + 1),
      { id: botId, role: "assistant", content: "", streaming: true },
    ]);

    void runStream(question, history, botId);
  }, [messages, sending, runStream]);

  function askNemanja() {
    const question = lastQuestionRef.current;
    const url = `https://wa.me/${SUPPORT_PHONE}?text=${encodeURIComponent(question)}`;
    Linking.openURL(url).catch(() => {});
  }

  function handleClose() {
    abortRef.current?.abort();
    router.back();
  }

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: palette.background }}
      edges={["top", "bottom"]}
    >
      <View className="px-4 pt-2 pb-3 flex-row items-center gap-3 border-b border-border">
        <Pressable onPress={handleClose} hitSlop={12}>
          <Ionicons name="chevron-down" size={26} color="#9CA3AF" />
        </Pressable>

        <AIAvatar size={38} processing={sending} />

        <View className="flex-1">
          <Text className="text-text text-base font-bold">
            NEMANJA AI
          </Text>
          <Text className="text-textSecondary text-xs">
            {t(
              "Digitalni AI savetnik za ishranu",
              "AI nutrition assistant"
            )}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1, minHeight: 0 }}
        behavior="padding"
        automaticOffset
      >
        <ChatBackground active={messages.length > 0} processing={sending} />

        <ScrollView
          ref={scrollRef}
          style={{ flex: 1, minHeight: 0, backgroundColor: "transparent" }}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() =>
            scrollRef.current?.scrollToEnd({ animated: true })
          }
        >
          {messages.length === 0 && (
            <View className="pt-10">
              <View className="items-center mb-8">
                <View className="mb-5">
                  <AIAvatar size={88} />
                </View>
                <Text className="text-text text-lg font-bold mb-1">
                  {t("Tu sam da pomognem", "Here to help")}
                </Text>
                <Text className="text-textSecondary text-sm text-center px-6">
                  {t(
                    "Razgovarajmo o tvojoj ishrani, ciljevima i svakodnevnim navikama.",
                    "Let's talk about your nutrition, goals and daily habits."
                  )}
                </Text>
              </View>

              <View className="gap-2">
                {suggestions.map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => send(s)}
                    className="bg-surface border border-border rounded-2xl px-4 py-3"
                  >
                    <Text className="text-text text-sm">{s}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {messages.map((m) => {
            if (m.role === "user") {
              return (
                <View key={m.id} className="items-end">
                  <View
                    className="bg-primary rounded-2xl px-4 py-3"
                    style={{ maxWidth: "85%" }}
                  >
                    <Text className="text-base" style={{ color: actionColor }}>{m.content}</Text>
                  </View>
                </View>
              );
            }

            const waiting = m.content.length === 0 && m.streaming;

            return (
              <View key={m.id} className="flex-row gap-2 items-start">
                <View className="mt-1">
                  <AIAvatar size={34} processing={waiting === true} />
                </View>

                <View className="flex-1" style={{ maxWidth: "85%" }}>
                  <View className="bg-surface border border-border rounded-2xl px-4 py-3">
                    {waiting ? (
                      <TypingIndicator />
                    ) : (
                      <Text className="text-text text-base leading-6">
                        {m.content || m.errorMessage || ""}
                        {m.streaming && m.content.length > 0 ? " ▌" : ""}
                      </Text>
                    )}
                  </View>

                  {m.failed && m.content.length > 0 && m.errorMessage && (
                    <Text className="text-textSecondary text-xs mt-2">
                      {m.errorMessage}
                    </Text>
                  )}

                  {m.failed && (
                    <Pressable
                      onPress={retry}
                      className="mt-2 flex-row items-center gap-1"
                    >
                      <Ionicons name="refresh" size={14} color="#B3FF47" />
                      <Text className="text-primary text-sm font-medium">
                        {t("Pokušaj ponovo", "Try again")}
                      </Text>
                    </Pressable>
                  )}

                  {m.escalated && !m.failed && (
                    <Pressable
                      onPress={askNemanja}
                      className="mt-2 bg-background border border-primary rounded-2xl px-4 py-3 flex-row items-center gap-2"
                    >
                      <Ionicons name="logo-whatsapp" size={18} color="#B3FF47" />
                      <Text className="text-primary text-sm font-bold flex-1">
                        {t("Pitaj Nemanju direktno", "Ask Nemanja directly")}
                      </Text>
                      <Ionicons name="chevron-forward" size={16} color="#B3FF47" />
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>

        <View className="px-4 pt-2 pb-2 border-t border-border flex-row items-end gap-2 bg-background"
          style={{ flexShrink: 0 }}>
          <View
            className="flex-1 bg-surface border rounded-2xl px-4 py-1"
            style={{
              borderColor: inputFocused
                ? palette.primary
                : palette.border,
            }}
          >
            <TextInput
              style={{
                color: palette.text,
                fontSize: 16,
                lineHeight: 23,
                paddingVertical: 10,
                minHeight: 44,
                maxHeight: 110,
                textAlignVertical: "top",
              }}
              selectionColor={palette.primary}
              cursorColor={palette.primary}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              placeholder={t("Upiši pitanje...", "Type a question...")}
              placeholderTextColor={palette.textSecondary}
              value={input}
              onChangeText={setInput}
              multiline
              editable={!sending}
            />
          </View>

          <Pressable
            onPress={() => send(input)}
            disabled={sending || input.trim().length === 0}
            className={`w-11 h-11 rounded-full items-center justify-center ${
              sending || input.trim().length === 0 ? "bg-surface" : "bg-primary"
            }`}
          >
            {sending ? (
              <ActivityIndicator color="#B3FF47" size="small" />
            ) : (
              <Ionicons
                name="arrow-up"
                size={20}
                color={input.trim().length === 0 ? palette.textSecondary : actionColor}
              />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}