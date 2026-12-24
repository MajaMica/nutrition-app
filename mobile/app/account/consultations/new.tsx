import { useEffect, useState, type ComponentProps } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AccountHeader from "../../../components/account/AccountHeader";
import FormField from "../../../components/account/FormField";
import SelectionCard from "../../../components/account/SelectionCard";
import SchedulePicker from "../../../components/consultations/SchedulePicker";
import { useTheme } from "../../../contexts/ThemeContext";
import { useTranslation } from "../../../hooks/useTranslation";
import { apiGetAuth, apiPost } from "../../../lib/api";
import {
  formatConsultationMoney,
  isCallChannel,
  isValidContactPhone,
  type Consultation,
  type ConsultationChannel,
  type ConsultationConfig,
} from "../../../lib/consultations";
import { colors } from "../../../theme/tokens";

type ChannelOption = {
  id: ConsultationChannel;
  icon: ComponentProps<typeof Ionicons>["name"];
};

const CHANNELS: ChannelOption[] = [
  { id: "chat", icon: "chatbubbles-outline" },
  { id: "whatsapp", icon: "logo-whatsapp" },
  { id: "viber", icon: "call-outline" },
  { id: "meet", icon: "videocam-outline" },
];

type RequestPayload =
  | { channel: "chat" }
  | { channel: "meet"; proposedAt: string }
  | { channel: "whatsapp" | "viber"; contactPhone: string; proposedAt: string };

export default function NewConsultationScreen() {
  const { t, language } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const locale = language === "en" ? "en-US" : "sr-RS";

  const [config, setConfig] = useState<ConsultationConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [channel, setChannel] = useState<ConsultationChannel | null>(null);
  const [channelError, setChannelError] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [proposedAt, setProposedAt] = useState<Date | null>(null);
  const [timeError, setTimeError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setLoadError(false);

    apiGetAuth<ConsultationConfig>("/consultations/config")
      .then((data) => {
        if (active) setConfig(data);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  function selectChannel(nextChannel: ConsultationChannel) {
    setChannel(nextChannel);
    setChannelError("");
    setPhoneError("");
    setTimeError("");
    setFormError("");
  }

  function handlePhoneChange(value: string) {
    setPhone(value);
    setPhoneError("");
    setFormError("");
  }

  function handleScheduleChange(value: Date | null) {
    setProposedAt(value);
    setTimeError("");
    setFormError("");
  }

  async function handleSubmit() {
    if (submitting) return;

    setChannelError("");
    setPhoneError("");
    setTimeError("");
    setFormError("");

    if (!channel) {
      setChannelError(t("consultations.channelRequired"));
      return;
    }

    if (!config || config.paymentProvider !== "mock") {
      setFormError(t("consultations.paymentUnavailable"));
      return;
    }

    let payload: RequestPayload;

    if (channel === "chat") {
      payload = { channel };
    } else {
      if (!proposedAt || proposedAt.getTime() <= Date.now()) {
        setTimeError(t("consultations.futureTimeRequired"));
        return;
      }

      if (channel === "meet") {
        payload = { channel, proposedAt: proposedAt.toISOString() };
      } else {
        if (!isValidContactPhone(phone)) {
          setPhoneError(t("consultations.phoneRequired"));
          return;
        }

        payload = {
          channel,
          contactPhone: phone.trim(),
          proposedAt: proposedAt.toISOString(),
        };
      }
    }

    setSubmitting(true);

    try {
      const consultation = await apiPost<Consultation>(
        "/consultations",
        payload
      );
      router.replace(`/account/consultations/${consultation.id}`);
    } catch (e) {
      const message = e instanceof Error ? e.message : "";

      if (message === "An open consultation of this type already exists") {
        setFormError(t("consultations.duplicate"));
      } else if (message === "Payment is not available") {
        setFormError(t("consultations.paymentUnavailable"));
      } else {
        setFormError(t("consultations.createError"));
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !config) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
        <AccountHeader title={t("consultations.newTitle")} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={palette.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  if (loadError && !config) {
    return (
      <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
        <AccountHeader title={t("consultations.newTitle")} />
        <View className="flex-1 items-center justify-center px-6 gap-4">
          <Ionicons
            name="cloud-offline-outline"
            size={36}
            color={palette.textSecondary}
          />
          <Text className="text-text text-base text-center">
            {t("consultations.loadError")}
          </Text>
          <Pressable
            onPress={() => setAttempt((value) => value + 1)}
            className="bg-surface border border-border rounded-xl px-6 py-3"
          >
            <Text className="text-primary font-semibold">
              {t("account.retry")}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const isCall = channel !== null && isCallChannel(channel);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <AccountHeader title={t("consultations.newTitle")} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        >
          <Text className="text-textSecondary text-sm leading-6 mb-5">
            {t("consultations.subtitle")}
          </Text>

          <Text className="text-textSecondary text-xs font-semibold uppercase mb-2">
            {t("consultations.channelLabel")}
          </Text>

          <View className="gap-2">
            {[0, 2].map((start) => (
              <View key={start} className="flex-row gap-2">
                {CHANNELS.slice(start, start + 2).map((option) => (
                  <SelectionCard
                    key={option.id}
                    label={t(`consultations.channels.${option.id}`)}
                    icon={option.icon}
                    selected={channel === option.id}
                    onPress={() => selectChannel(option.id)}
                  />
                ))}
              </View>
            ))}
          </View>

          {channelError ? (
            <Text className="text-red-500 text-xs mt-2">{channelError}</Text>
          ) : null}

          {channel ? (
            <Text className="text-textSecondary text-xs leading-5 mt-3">
              {t(`consultations.hints.${channel}`)}
            </Text>
          ) : null}

          {isCall && channel !== null && (
            <View className="mt-6 gap-4">
              {channel !== "meet" && (
                <FormField
                  label={t("consultations.phoneLabel")}
                  value={phone}
                  onChange={handlePhoneChange}
                  placeholder={t("consultations.phonePlaceholder")}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  maxLength={24}
                  error={phoneError || undefined}
                />
              )}

              <View className="gap-2">
                <Text className="text-textSecondary text-xs font-semibold uppercase">
                  {t("consultations.preferredTime")}
                </Text>
                <SchedulePicker key={channel} onChange={handleScheduleChange} />
                {timeError ? (
                  <Text className="text-red-500 text-xs">{timeError}</Text>
                ) : null}
              </View>
            </View>
          )}

          {config && (
            <View className="bg-surface border border-border rounded-3xl p-5 mt-6 gap-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-textSecondary text-sm">
                  {t("consultations.price")}
                </Text>
                <Text className="text-text text-2xl font-bold">
                  {formatConsultationMoney(
                    config.amountCents,
                    config.currency,
                    locale
                  )}
                </Text>
              </View>
              {config.paymentProvider === "mock" ? (
                <Text className="text-textSecondary text-xs leading-5">
                  {t("consultations.simulatedPaymentNote")}
                </Text>
              ) : (
                <Text className="text-red-500 text-xs">
                  {t("consultations.paymentUnavailable")}
                </Text>
              )}
            </View>
          )}

          {formError ? (
            <Text className="text-red-500 text-sm mt-4">{formError}</Text>
          ) : null}

          <Pressable
            onPress={handleSubmit}
            disabled={
              submitting ||
              !config ||
              config.paymentProvider !== "mock" ||
              channel === null
            }
            accessibilityRole="button"
            className={`mt-6 rounded-2xl py-4 items-center ${
              submitting ||
              !config ||
              config.paymentProvider !== "mock" ||
              channel === null
                ? "bg-surface border border-border"
                : "bg-primary"
            }`}
          >
            {submitting ? (
              <ActivityIndicator color={palette.primary} size="small" />
            ) : (
              <Text
                className={`font-bold text-sm ${
                  channel === null ||
                  !config ||
                  config.paymentProvider !== "mock"
                    ? "text-textSecondary"
                    : "text-background"
                }`}
              >
                {t("consultations.simulatePayment")}
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
