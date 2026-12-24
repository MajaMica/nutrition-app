import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AccountHeader from "../../../components/account/AccountHeader";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import { useTheme } from "../../../contexts/ThemeContext";
import { useTranslation } from "../../../hooks/useTranslation";
import { apiGetAuth, apiPost } from "../../../lib/api";
import {
  formatConsultationDateTime,
  formatConsultationMoney,
  mergeConsultationMessages,
  type Consultation,
  type ConsultationConfig,
  type ConsultationDetailResponse,
  type ConsultationMessage,
  type ConsultationStatus,
} from "../../../lib/consultations";
import { colors } from "../../../theme/tokens";

const POLL_MS = 3000;
const MESSAGE_MAX_LENGTH = 2000;

export default function ConsultationDetailScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const consultationId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { t, language } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const locale = language === "en" ? "en-US" : "sr-RS";
  const actionColor = theme === "dark" ? "#0D0D0D" : "#FFFFFF";

  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [messages, setMessages] = useState<ConsultationMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [chatMessageLimit, setChatMessageLimit] = useState(15);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [cancelVisible, setCancelVisible] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [openError, setOpenError] = useState("");
  const scrollRef = useRef<ScrollView | null>(null);

  useEffect(() => {
    let active = true;

    apiGetAuth<ConsultationConfig>("/consultations/config")
      .then((data) => {
        if (active) setChatMessageLimit(data.chatMessageLimit);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!consultationId) {
        setLoading(false);
        setError(true);
        return;
      }

      let cancelled = false;
      let inFlight = false;

      setLoading(true);
      setError(false);

      async function load() {
        if (inFlight) return;
        inFlight = true;

        try {
          const data = await apiGetAuth<ConsultationDetailResponse>(
            `/consultations/${consultationId}`
          );
          if (cancelled) return;

          setConsultation(data.consultation);
          setMessages((previous) =>
            mergeConsultationMessages(previous, data.messages)
          );
          setError(false);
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
    }, [consultationId])
  );

  async function handleSend() {
    if (!consultationId || sending) return;

    const body = input.trim();
    if (!body) return;

    setSending(true);
    setSendError("");

    try {
      const data = await apiPost<{
        message: ConsultationMessage;
        consultation: Consultation;
      }>(`/consultations/${consultationId}/messages`, { body });
      setConsultation(data.consultation);
      setMessages((previous) =>
        mergeConsultationMessages(previous, [data.message])
      );
      setInput("");
    } catch (e) {
      const message = e instanceof Error ? e.message : "";

      setSendError(
        message === "Message limit reached"
          ? t("consultations.limitReached")
          : t("consultations.sendError")
      );
    } finally {
      setSending(false);
    }
  }

  async function handleCancel() {
    if (!consultationId || cancelling) return;

    setCancelVisible(false);
    setCancelling(true);
    setCancelError("");

    try {
      const updated = await apiPost<Consultation>(
        `/consultations/${consultationId}/cancel`,
        {}
      );
      setConsultation(updated);
    } catch {
      setCancelError(t("consultations.cancelError"));
    } finally {
      setCancelling(false);
    }
  }

  async function openMeetingLink() {
    if (!consultation?.meetingLink) return;

    setOpenError("");

    try {
      await Linking.openURL(consultation.meetingLink);
    } catch {
      setOpenError(t("consultations.openError"));
    }
  }

  const statusColors: Record<ConsultationStatus, string> = {
    pending: theme === "dark" ? "#E5B66B" : "#946018",
    active: palette.primary,
    scheduled: theme === "dark" ? "#7DD3FC" : "#0369A1",
    completed: palette.textSecondary,
    cancelled: theme === "dark" ? "#FCA5A5" : "#B91C1C",
  };

  function chatStatusNote() {
    if (!consultation) return "";
    if (consultation.status === "pending") {
      return t("consultations.pendingChat");
    }
    if (consultation.status === "completed") {
      return t("consultations.completed");
    }
    if (consultation.status === "cancelled") {
      return t("consultations.cancelled");
    }
    return "";
  }

  function callStatusNote() {
    if (!consultation) return "";
    if (consultation.status === "pending") {
      return t("consultations.callPending");
    }
    if (consultation.status === "completed") {
      return t("consultations.completed");
    }
    if (consultation.status === "cancelled") {
      return t("consultations.cancelled");
    }
    if (consultation.status === "scheduled") {
      if (consultation.channel === "whatsapp") {
        return t("consultations.callScheduledWhatsapp");
      }
      if (consultation.channel === "viber") {
        return t("consultations.callScheduledViber");
      }
      return t("consultations.callScheduledMeet");
    }
    return "";
  }

  const isChat = consultation?.channel === "chat";
  const remaining = consultation
    ? Math.max(0, chatMessageLimit - consultation.userMessageCount)
    : 0;
  const canSend = consultation?.status === "active" && remaining > 0;
  const canCancel =
    consultation?.status === "pending" ||
    consultation?.status === "scheduled";

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <AccountHeader title={t("consultations.detailTitle")} />

      <KeyboardAvoidingView
        style={{ flex: 1, minHeight: 0 }}
        behavior="padding"
        automaticOffset
      >
        {!consultation ? (
          loading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator color={palette.primary} size="large" />
            </View>
          ) : (
            <View className="flex-1 items-center justify-center px-8">
              <Ionicons
                name="cloud-offline-outline"
                size={44}
                color={palette.textSecondary}
              />
              <Text className="text-text text-base text-center mt-4">
                {t("consultations.loadError")}
              </Text>
            </View>
          )
        ) : (
          <>
            <View className="px-4 pt-2 pb-2 gap-1">
              <View className="flex-row flex-wrap items-center gap-2">
                <View
                  className="rounded-full border px-2 py-1"
                  style={{
                    borderColor: `${statusColors[consultation.status]}55`,
                    backgroundColor: `${statusColors[consultation.status]}18`,
                  }}
                >
                  <Text
                    className="text-[11px] font-semibold"
                    style={{ color: statusColors[consultation.status] }}
                  >
                    {t(`consultations.statuses.${consultation.status}`)}
                  </Text>
                </View>
                <Text className="text-textSecondary text-xs">
                  {t(`consultations.channels.${consultation.channel}`)} ·{" "}
                  {formatConsultationMoney(
                    consultation.amountCents,
                    consultation.currency,
                    locale
                  )}
                </Text>
              </View>
              {consultation.paymentProvider === "mock" && (
                <Text className="text-textSecondary text-[11px]">
                  {t("consultations.simulatedPayment")}
                </Text>
              )}
            </View>

            {isChat ? (
              <>
                <ScrollView
                  ref={scrollRef}
                  style={{ flex: 1, minHeight: 0 }}
                  contentContainerStyle={{
                    paddingHorizontal: 16,
                    paddingTop: 8,
                    paddingBottom: 16,
                    gap: 10,
                    flexGrow: 1,
                  }}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  onContentSizeChange={() =>
                    scrollRef.current?.scrollToEnd({ animated: true })
                  }
                >
                  {chatStatusNote() ? (
                    <View className="bg-surface border border-border rounded-2xl px-4 py-3">
                      <Text className="text-textSecondary text-xs leading-5">
                        {chatStatusNote()}
                      </Text>
                    </View>
                  ) : null}

                  {consultation.status === "active" && (
                    <Text className="text-textSecondary text-xs">
                      {t("consultations.messagesLeft")}: {remaining}
                    </Text>
                  )}

                  {messages.length === 0 && (
                    <Text className="text-textSecondary text-sm text-center py-8">
                      {t("consultations.emptyMessages")}
                    </Text>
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
                            style={
                              fromAdmin ? undefined : { color: actionColor }
                            }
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
                            {fromAdmin
                              ? `${t("consultations.consultant")} · `
                              : ""}
                            {new Date(message.createdAt).toLocaleTimeString(
                              locale,
                              { hour: "2-digit", minute: "2-digit" }
                            )}
                          </Text>
                        </View>
                      </View>
                    );
                  })}

                  {consultation.status === "active" && remaining === 0 && (
                    <Text className="text-textSecondary text-xs leading-5">
                      {t("consultations.limitReached")}
                    </Text>
                  )}

                  {canCancel && (
                    <Pressable
                      onPress={() => setCancelVisible(true)}
                      className="self-start border border-red-500/40 rounded-xl px-4 py-2"
                    >
                      <Text className="text-red-500 text-sm font-medium">
                        {t("consultations.cancelAction")}
                      </Text>
                    </Pressable>
                  )}
                </ScrollView>

                {canSend && (
                  <View className="px-4 pt-2 pb-2 border-t border-border bg-background">
                    {sendError ? (
                      <Text className="text-red-500 text-xs mb-2">
                        {sendError}
                      </Text>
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
                          placeholder={t("consultations.inputPlaceholder")}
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
                        accessibilityLabel={t("consultations.send")}
                        className={`w-11 h-11 rounded-full items-center justify-center ${
                          sending || input.trim().length === 0
                            ? "bg-surface"
                            : "bg-primary"
                        }`}
                      >
                        {sending ? (
                          <ActivityIndicator
                            color={palette.primary}
                            size="small"
                          />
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
                )}

                {cancelError ? (
                  <Text className="px-4 pb-2 text-red-500 text-xs">
                    {cancelError}
                  </Text>
                ) : null}
              </>
            ) : (
              <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                  paddingHorizontal: 16,
                  paddingTop: 8,
                  paddingBottom: 24,
                  gap: 12,
                }}
              >
                {callStatusNote() ? (
                  <View className="bg-surface border border-border rounded-2xl px-4 py-3">
                    <Text className="text-textSecondary text-xs leading-5">
                      {callStatusNote()}
                    </Text>
                  </View>
                ) : null}

                <View className="bg-surface border border-border rounded-2xl p-4 gap-4">
                  {consultation.proposedAt && (
                    <View>
                      <Text className="text-textSecondary text-xs">
                        {t("consultations.proposedTime")}
                      </Text>
                      <Text className="text-text text-sm font-semibold mt-1">
                        {formatConsultationDateTime(
                          consultation.proposedAt,
                          locale
                        )}
                      </Text>
                    </View>
                  )}

                  {consultation.scheduledAt && (
                    <View>
                      <Text className="text-textSecondary text-xs">
                        {t("consultations.scheduledTime")}
                      </Text>
                      <Text className="text-text text-sm font-semibold mt-1">
                        {formatConsultationDateTime(
                          consultation.scheduledAt,
                          locale
                        )}
                      </Text>
                    </View>
                  )}

                  {consultation.contactPhone && (
                    <View>
                      <Text className="text-textSecondary text-xs">
                        {t("consultations.phone")}
                      </Text>
                      <Text className="text-text text-sm font-semibold mt-1">
                        {consultation.contactPhone}
                      </Text>
                    </View>
                  )}

                  {consultation.channel === "meet" && (
                    <View className="gap-2">
                      {consultation.meetingLink ? (
                        <Pressable
                          onPress={openMeetingLink}
                          accessibilityRole="button"
                          className="bg-primary rounded-2xl py-3 flex-row items-center justify-center gap-2"
                        >
                          <Ionicons
                            name="videocam-outline"
                            size={19}
                            color={actionColor}
                          />
                          <Text
                            className="font-bold text-sm"
                            style={{ color: actionColor }}
                          >
                            {t("consultations.joinMeet")}
                          </Text>
                        </Pressable>
                      ) : (
                        <Text className="text-textSecondary text-xs">
                          {t("consultations.noMeetLink")}
                        </Text>
                      )}
                    </View>
                  )}
                </View>

                {openError ? (
                  <Text className="text-red-500 text-xs">{openError}</Text>
                ) : null}

                {canCancel && (
                  <Pressable
                    onPress={() => setCancelVisible(true)}
                    className="border border-red-500/40 rounded-xl px-4 py-3 items-center"
                  >
                    <Text className="text-red-500 text-sm font-medium">
                      {t("consultations.cancelAction")}
                    </Text>
                  </Pressable>
                )}

                {cancelError ? (
                  <Text className="text-red-500 text-xs">{cancelError}</Text>
                ) : null}
              </ScrollView>
            )}
          </>
        )}
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={cancelVisible}
        title={t("consultations.cancelTitle")}
        description={t("consultations.cancelDescription")}
        confirmLabel={t("consultations.cancelConfirm")}
        cancelLabel={t("consultations.keep")}
        variant="danger"
        onConfirm={handleCancel}
        onCancel={() => setCancelVisible(false)}
      />
    </SafeAreaView>
  );
}
