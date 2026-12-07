import { View, Text, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors } from "../../theme/tokens";
import type { AccountProfile } from "../../hooks/useAccountProfile";
import MembershipCard from "./MembershipCard";

type Props = {
  user: AccountProfile | null;
  loading: boolean;
  error: boolean;
};

export default function ProfileHeader({
  user,
  loading,
  error,
}: Props) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const palette = colors[theme];

  const initials = (user?.name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => Array.from(part)[0].toUpperCase())
    .join("");

  return (
    <View className="mx-4 mb-6 p-4 rounded-3xl bg-surface border border-border gap-4">
      <View className="flex-row items-center gap-4">
        <View
          className="w-16 h-16 rounded-2xl items-center justify-center border"
          style={{
            backgroundColor: `${palette.primary}12`,
            borderColor: `${palette.primary}30`,
          }}
        >
          {loading && !user ? (
            <ActivityIndicator color={palette.primary} />
          ) : initials ? (
            <Text className="text-primary text-2xl font-bold">
              {initials}
            </Text>
          ) : (
            <Ionicons
              name="person-outline"
              size={28}
              color={palette.primary}
            />
          )}
        </View>

        <View className="flex-1 gap-1">
          <Text
            className="text-text text-xl font-bold"
            numberOfLines={2}
          >
            {user?.name ||
              t(
                loading
                  ? "common.loading"
                  : error
                    ? "profile.loadError"
                    : "profile.user"
              )}
          </Text>

          {user?.email ? (
            <Text
              className="text-textSecondary text-xs"
              numberOfLines={2}
            >
              {user.email}
            </Text>
          ) : null}
        </View>
      </View>

      <MembershipCard />
    </View>
  );
}
