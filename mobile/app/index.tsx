import { View, Text, Pressable, Image, ScrollView, StyleSheet, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Svg, { LinearGradient, Stop, Rect } from "react-native-svg";
import { useTranslation } from "../hooks/useTranslation";

const BACKGROUND = "#0D0D0D";
const PRIMARY = "#B3FF47";

export default function Welcome() {
  const { t } = useTranslation();
  const { height, width } = useWindowDimensions();
  const imageHeight = Math.min(width * 1.25, height * 0.58);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: BACKGROUND }}
      edges={["top", "bottom"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        bounces={false}
      >
        <View
          style={{
            width: "100%",
            height: imageHeight,
            overflow: "hidden",
          }}
        >
          <Image
            source={require("../assets/images/branding/welcome-ai.webp")}
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />

          <View
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
          >
            <Svg width="100%" height="100%">

                <LinearGradient
                  id="welcomeFade"
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <Stop offset="0%" stopColor={BACKGROUND} stopOpacity={0} />
                  <Stop offset="50%" stopColor={BACKGROUND} stopOpacity={0} />
                  <Stop offset="72%" stopColor={BACKGROUND} stopOpacity={0.25} />
                  <Stop offset="88%" stopColor={BACKGROUND} stopOpacity={0.85} />
                  <Stop offset="100%" stopColor={BACKGROUND} stopOpacity={1} />
                </LinearGradient>


              <Rect
                width="100%"
                height="100%"
                fill="url(#welcomeFade)"
              />
            </Svg>
          </View>
        </View>

        <View
          className="px-6 pb-5"
          style={{ marginTop: -64 }}
        >
          <Text
            className="text-xs font-semibold mb-2"
            style={{
              color: PRIMARY,
              letterSpacing: 4,
            }}
          >
            CHEF NEMANJA
          </Text>

          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 34,
              lineHeight: 39,
              fontWeight: "800",
              letterSpacing: -1.5,
              marginBottom: 10,
            }}
          >
            {t("welcome.title")}
          </Text>

          <Text
            className="text-sm leading-5 mb-5"
            style={{ color: "#A0A0A0" }}
          >
            {t("welcome.subtitle")}
          </Text>

          <Pressable
            onPress={() => router.push("/onboarding/language")}
            accessibilityRole="button"
            className="flex-row items-center justify-center rounded-2xl py-4 px-5"
            style={{ backgroundColor: PRIMARY }}
          >
            <View className="w-5" />

            <Text
              className="flex-1 text-center text-base font-bold"
              style={{ color: BACKGROUND }}
            >
              {t("welcome.start")}
            </Text>

            <Ionicons
              name="arrow-forward-outline"
              size={21}
              color={BACKGROUND}
            />
          </Pressable>

          <Pressable
            onPress={() => router.push("/auth/login")}
            accessibilityRole="button"
            className="items-center py-3"
          >
            <Text
              className="text-sm font-medium"
              style={{ color: "#C0C0C0" }}
            >
              {t("welcome.hasAccount")}
            </Text>
          </Pressable>


        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
