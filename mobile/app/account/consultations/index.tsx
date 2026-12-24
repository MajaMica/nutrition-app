import { useCallback, useState, type ComponentProps } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AccountHeader from "../../../components/account/AccountHeader";
import { useTheme } from "../../../contexts/ThemeContext";
import { useTranslation } from "../../../hooks/useTranslation";
import { apiGetAuth } from "../../../lib/api";
import {
  formatConsultationDateTime,
  type Consultation,
  type ConsultationChannel,
  type ConsultationStatus,
  type ConsultationsResponse,
} from "../../../lib/consultations";
import { colors } from "../../../theme/tokens";

const CHANNEL_ICONS: Record<
  ConsultationChannel,
  ComponentProps<typeof Ionicons>["name"]
> = {
  chat: "chatbubbles-outline",
  whatsapp: "logo-whatsapp",
  viber: "call-outline",
  meet: "videocam-outline",
};

const POLL_MS = 10000;

export default function ConsultationsScreen() {
  const { t, language } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];
  const locale = language === "en" ? "en-US" : "sr-RS";
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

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
          const data = await apiGetAuth<ConsultationsResponse>(
            "/consultations"
          );
          if (cancelled) return;
          setConsultations(data.consultations);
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
    }, [])
  );

  const statusColors: Record<ConsultationStatus, string> = {
    pending: theme === "dark" ? "#E5B66B" : "#946018",
    active: palette.primary,
    scheduled: theme === "dark" ? "#7DD3FC" : "#0369A1",
    completed: palette.textSecondary,
    cancelled: theme === "dark" ? "#FCA5A5" : "#B91C1C",
  };

  function timeLabel(consultation: Consultation) {
    if (consultation.scheduledAt) {
      return `${t("consultations.scheduledTime")}: ${formatConsultationDateTime(
        consultation.scheduledAt,
        locale
      )}`;
    }

    if (consultation.channel !== "chat" && consultation.proposedAt) {
      return `${t("consultations.proposedTime")}: ${formatConsultationDateTime(
        consultation.proposedAt,
        locale
      )}`;
    }

    return formatConsultationDateTime(consultation.createdAt, locale);
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <AccountHeader title={t("consultations.title")} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      >
        <View className="bg-surface border border-border rounded-3xl p-5 mb-5">
          <View className="flex-row items-center gap-3 mb-4">
            <View
              className="w-12 h-12 rounded-2xl items-center justify-center"
              style={{ backgroundColor: `${palette.primary}15` }}
            >
              <Ionicons
                name="headset-outline"
                size={23}
                color={palette.primary}
              />
            </View>

            <View className="flex-1">
              <Text className="text-text text-lg font-bold">
                {t("consultations.title")}
              </Text>
              <Text className="text-textSecondary text-xs leading-5 mt-0.5">
                {t("consultations.subtitle")}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => router.push("/account/consultations/new")}
            accessibilityRole="button"
            className="bg-primary rounded-xl py-3 flex-row items-center justify-center gap-2"
          >
            <Ionicons name="add-outline" size={18} color={palette.background} />
            <Text className="text-background font-bold text-sm">
              {t("consultations.newAction")}
            </Text>
          </Pressable>
        </View>

        {error && (
          <Text className="text-red-500 text-sm mb-4">
            {t("consultations.loadError")}
          </Text>
        )}

        {loading && consultations.length === 0 ? (
          <View className="py-16 items-center">
            <ActivityIndicator color={palette.primary} size="large" />
          </View>
        ) : consultations.length === 0 && !error ? (
          <View className="items-center py-14 px-6">
            <Ionicons
              name="calendar-outline"
              size={48}
              color={palette.textSecondary}
            />
            <Text className="text-textSecondary text-sm text-center mt-4">
              {t("consultations.empty")}
            </Text>
          </View>
        ) : (
          consultations.map((consultation) => {
            const statusColor = statusColors[consultation.status];

            return (
              <Pressable
                key={consultation.id}
                onPress={() =>
                  router.push(`/account/consultations/${consultation.id}`)
                }
                accessibilityRole="button"
                className="bg-surface border border-border rounded-2xl p-4 mb-3"
              >
                <View className="flex-row items-center justify-between gap-2">
                  <View className="flex-row items-center gap-2 flex-1">
                    <Ionicons
                      name={CHANNEL_ICONS[consultation.channel]}
                      size={18}
                      color={palette.primary}
                    />
                    <Text className="text-text text-sm font-semibold">
                      {t(`consultations.channels.${consultation.channel}`)}
                    </Text>
                  </View>

                  <View
                    className="rounded-full border px-2 py-1"
                    style={{
                      borderColor: `${statusColor}55`,
                      backgroundColor: `${statusColor}18`,
                    }}
                  >
                    <Text
                      className="text-[11px] font-semibold"
                      style={{ color: statusColor }}
                    >
                      {t(`consultations.statuses.${consultation.status}`)}
                    </Text>
                  </View>
                </View>

                <Text className="text-textSecondary text-xs mt-2">
                  {timeLabel(consultation)}
                </Text>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
