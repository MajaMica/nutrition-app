import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../contexts/ThemeContext";
import { colors, spacing, radius } from "../../theme/tokens";

type Props = {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  variant?: "default" | "warning" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({
  visible,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = "default",
  onConfirm,
  onCancel,
}: Props) {
  const { theme } = useTheme();
  const palette = colors[theme];

  const accent = variant === "danger"
    ? theme === "dark" ? "#F87171" : "#B91C1C"
    : variant === "warning"
      ? theme === "dark" ? "#E5B66B" : "#946018"
      : palette.primary;

  const confirmColor = variant === "danger"
    ? "#B91C1C"
    : palette.primary;

  const confirmTextColor = variant === "danger" || theme === "light"
    ? "#FFFFFF"
    : "#0D0D0D";

  const icon = variant === "danger"
    ? "trash-outline"
    : variant === "warning"
      ? "swap-horizontal-outline"
      : "checkmark-circle-outline";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View
          accessibilityViewIsModal
          style={[
            styles.dialog,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            },
          ]}
        >
          <View
            style={[
              styles.icon,
              { backgroundColor: `${accent}18` },
            ]}
          >
            <Ionicons
              name={icon}
              size={26}
              color={accent}
            />
          </View>

          <View style={styles.content}>
            <Text
              accessibilityRole="header"
              style={[styles.title, { color: palette.text }]}
            >
              {title}
            </Text>

            <Text
              style={[
                styles.description,
                { color: palette.textSecondary },
              ]}
            >
              {description}
            </Text>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: palette.border },
            ]}
          />

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              style={[
                styles.button,
                {
                  backgroundColor: palette.background,
                  borderColor: palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.buttonText,
                  { color: palette.text },
                ]}
              >
                {cancelLabel}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              style={[
                styles.button,
                {
                  backgroundColor: confirmColor,
                  borderColor: confirmColor,
                },
              ]}
            >
              <Text
                style={[
                  styles.buttonText,
                  { color: confirmTextColor },
                ]}
              >
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
    backgroundColor: "rgba(0,0,0,0.72)",
  },
  dialog: {
    width: "100%",
    maxWidth: 420,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    gap: spacing.sm,
  },
  title: {
    fontSize: 21,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
  },
  divider: {
    height: 1,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  button: {
    flex: 1,
    minHeight: 48,
    padding: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
});
