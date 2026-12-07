import { ActivityIndicator, View } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

export default function AuthLoadingScreen() {
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <View className="flex-1 items-center justify-center bg-background">
      <ActivityIndicator
        size="large"
        color={palette.primary}
      />
    </View>
  );
}
