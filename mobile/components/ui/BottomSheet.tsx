import type { ReactNode } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { colors, radius, spacing } from "../../theme/tokens";

type Props = {
  visible: boolean;
  title: string;
  subtitle?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onClose: () => void;
  children: ReactNode;
};

export default function BottomSheet({
  visible,
  title,
  subtitle,
  icon,
  onClose,
  children,
}: Props) {
  const { theme } = useTheme();
  const { language } = useTranslation();
  const palette = colors[theme];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessible={false}
        />

        <View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <SafeAreaView edges={["bottom"]}>
            <View style={styles.content}>
              <View
                style={[
                  styles.handle,
                  { backgroundColor: palette.textSecondary },
                ]}
              />

              <View style={styles.header}>
                {icon && (
                  <View
                    style={[
                      styles.icon,
                      { backgroundColor: `${palette.primary}15` },
                    ]}
                  >
                    <Ionicons
                      name={icon}
                      size={22}
                      color={palette.primary}
                    />
                  </View>
                )}

                <View style={styles.heading}>
                  {subtitle && (
                    <Text
                      style={[
                        styles.subtitle,
                        { color: palette.textSecondary },
                      ]}
                    >
                      {subtitle}
                    </Text>
                  )}

                  <Text
                    style={[
                      styles.title,
                      { color: palette.text },
                    ]}
                  >
                    {title}
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    language === "en" ? "Close" : "Zatvori"
                  }
                  onPress={onClose}
                  style={[
                    styles.close,
                    {
                      backgroundColor: palette.background,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="close-outline"
                    size={22}
                    color={palette.textSecondary}
                  />
                </Pressable>
              </View>

              {children}
            </View>
          </SafeAreaView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    maxHeight: "94%",
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: radius.full,
    alignSelf: "center",
    opacity: 0.35,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    flex: 1,
    gap: 3,
  },
  subtitle: {
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 21,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  close: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
