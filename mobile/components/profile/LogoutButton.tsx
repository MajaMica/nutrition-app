import { Text, Pressable, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../../hooks/useTranslation";

type Props = {
  loading: boolean;
  onPress: () => void;
};

export default function LogoutButton({
  loading,
  onPress,
}: Props) {
  const { t } = useTranslation();

  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: loading }}
      className="mx-4 mb-6 min-h-12 rounded-2xl border border-red-500/30 flex-row items-center justify-center gap-2"
      style={{ opacity: loading ? 0.5 : 1 }}
    >
      {loading ? (
        <ActivityIndicator color="#EF4444" />
      ) : (
        <>
          <Ionicons
            name="log-out-outline"
            size={21}
            color="#EF4444"
          />

          <Text className="text-red-500 text-sm font-semibold">
            {t("profile.logout")}
          </Text>
        </>
      )}
    </Pressable>
  );
}
