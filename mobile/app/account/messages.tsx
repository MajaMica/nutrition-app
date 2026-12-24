import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AccountHeader from "../../components/account/AccountHeader";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { apiGetAuth, apiPost } from "../../lib/api";
import { colors } from "../../theme/tokens";

type SupportMessage = {
  id: string;
  userId: string;
  senderId: string;
  senderRole: "user" | "admin";
  body: string;
  readAt: string | null;
  createdAt: string;
};

type MessagesResponse = {
  messages: SupportMessage[];
  hasMore: boolean;
};

const POLL_MS = 3000;
const MESSAGE_MAX_LENGTH = 2000;

function mergeMessages(
  current: SupportMessage[],
  incoming: SupportMessage[]
): SupportMessage[] {
  const byId = new Map<string, SupportMessage>();

  for (const message of [...current, ...incoming]) {
    byId.set(message.id, message);
  }

  return [...byId.values()].sort((left, right) => {
    const difference =
      new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();

    return difference !== 0 ? difference : left.id.localeCompare(right.id);
  });
}

export default function MessagesScreen() {
  const { t, language } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const actionColor = theme === "dark" ? "#0D0D0D" : "#FFFFFF";
  const locale = language === "en" ? "en-US" : "sr-RS";

  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const scrollRef = useRef<ScrollView | null>(null);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      let inFlight = false;

      setLoading(true);
      setError(false);

      async function load() {
        if (inFlight) return;
        inFlight = true;

        try {
          const data = await apiGetAuth<MessagesResponse>(
            "/support/messages?limit=50"
          );
          if (cancelled) return;

          setMessages((previous) => mergeMessages(previous, data.messages));
          setError(false);

          const hasUnreadAdminMessages = data.messages.some(
            (message) =>
              message.senderRole === "admin" && message.readAt === null
          );

          if (hasUnreadAdminMessages) {
            await apiPost<{ ok: boolean }>("/support/read", {});
          }
        } catch {
          if (!cancelled) setError(true);
        } finally {
          inFlight = false;
          if (!cancelled) setLoading(false);
        }
      }

      void load();
      const timer = setInterval(load, POLL_MS);

      return () => {
        cancelled = true;
        clearInterval(timer);
      };
    }, [])
  );

  async function handleSend() {
    const body = input.trim();
    if (!body || sending) return;

    setSending(true);
    setSendError("");

    try {
      const message = await apiPost<SupportMessage>("/support/messages", {
        body,
      });
      setMessages((previous) => mergeMessages(previous, [message]));
      setInput("");
    } catch (e) {
      const message = e instanceof Error ? e.message : "";

      setSendError(
        message === "Too many messages"
          ? t("support.rateLimited")
          : message === "Feature not available"
            ? t("support.unavailable")
            : t("support.sendError")
      );
    } finally {
      setSending(false);
    }
  }

  function formatTime(value: string) {
    return new Date(value).toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <AccountHeader title={t("support.title")} />

      <KeyboardAvoidingView
        style={{ flex: 1, minHeight: 0 }}
        behavior="padding"
        automaticOffset
      >
        {loading && messages.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={palette.primary} size="large" />
          </View>
        ) : error && messages.length === 0 ? (
          <View className="flex-1 items-center justify-center px-8">
            <Ionicons
              name="chatbubbles-outline"
              size={52}
              color={palette.textSecondary}
            />
            <Text className="text-text text-lg font-bold mt-4 text-center">
              {t("support.loadError")}
            </Text>
          </View>
        ) : (
          <>
            <ScrollView
              ref={scrollRef}
              style={{ flex: 1, minHeight: 0 }}
              contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              onContentSizeChange={() =>
                scrollRef.current?.scrollToEnd({ animated: true })
              }
            >
              {error && (
                <Text className="text-red-500 text-xs text-center">
                  {t("support.loadError")}
                </Text>
              )}

              {messages.length === 0 && !error && (
                <View className="flex-1 items-center justify-center px-8 py-16">
                  <Ionicons
                    name="chatbubbles-outline"
                    size={52}
                    color={palette.textSecondary}
                  />
                  <Text className="text-textSecondary text-sm text-center mt-4">
                    {t("support.empty")}
                  </Text>
                </View>
              )}

              {messages.map((message) => {
                const fromAdmin = message.senderRole === "admin";

                return (
                  <View
                    key={message.id}
                    className={`flex-row ${
                      fromAdmin ? "justify-start" : "justify-end"
                    }`}
                  >
                    <View
                      className={`rounded-2xl px-4 py-3 ${
                        fromAdmin
                          ? "bg-surface border border-border"
                          : "bg-primary"
                      }`}
                      style={{ maxWidth: "85%" }}
                    >
                      <Text
                        className={`text-base leading-6 ${
                          fromAdmin ? "text-text" : ""
                        }`}
                        style={fromAdmin ? undefined : { color: actionColor }}
                      >
                        {message.body}
                      </Text>
                      <Text
                        className={`text-[11px] mt-1 ${
                          fromAdmin ? "text-textSecondary" : ""
                        }`}
                        style={
                          fromAdmin
                            ? undefined
                            : { color: actionColor, opacity: 0.65 }
                        }
                      >
                        {fromAdmin ? `${t("support.fromSupport")} · ` : ""}
                        {formatTime(message.createdAt)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </ScrollView>

            <View className="px-4 pt-2 pb-2 border-t border-border bg-background">
              {sendError ? (
                <Text className="text-red-500 text-xs mb-2">{sendError}</Text>
              ) : null}

              <View className="flex-row items-end gap-2">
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
                    placeholder={t("support.placeholder")}
                    placeholderTextColor={palette.textSecondary}
                    value={input}
                    onChangeText={setInput}
                    multiline
                    maxLength={MESSAGE_MAX_LENGTH}
                    editable={!sending}
                  />
                </View>

                <Pressable
                  onPress={handleSend}
                  disabled={sending || input.trim().length === 0}
                  accessibilityRole="button"
                  accessibilityLabel={t("support.send")}
                  className={`w-11 h-11 rounded-full items-center justify-center ${
                    sending || input.trim().length === 0
                      ? "bg-surface"
                      : "bg-primary"
                  }`}
                >
                  {sending ? (
                    <ActivityIndicator color={palette.primary} size="small" />
                  ) : (
                    <Ionicons
                      name="arrow-up"
                      size={20}
                      color={
                        input.trim().length === 0
                          ? palette.textSecondary
                          : actionColor
                      }
                    />
                  )}
                </Pressable>
              </View>
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
