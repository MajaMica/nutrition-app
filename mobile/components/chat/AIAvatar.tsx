import { Image, View } from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { colors } from "../../theme/tokens";

type Props = {
  size?: number;
};

export default function AIAvatar({ size = 36 }: Props) {
  const { theme } = useTheme();
  const palette = colors[theme];

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1,
        borderColor: `${palette.primary}60`,
        backgroundColor: palette.surface,
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      <Image
        source={require("../../assets/images/branding/nemanja-ai.webp")}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
      />
    </View>
  );
}
