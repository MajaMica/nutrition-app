import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../contexts/ThemeContext";
import { useFoods } from "../../hooks/useFoods";
import { colors } from "../../theme/tokens";
import SearchField from "../../components/ui/SearchField";
import FoodCategoryFilter from "../../components/foods/FoodCategoryFilter";
import FoodListItem from "../../components/foods/FoodListItem";

export default function FoodsScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const palette = colors[theme];

  const {
    foods,
    query,
    setQuery,
    selectedCategory,
    setSelectedCategory,
    loading,
    error,
    reload,
  } = useFoods();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <View className="px-4 pt-4 pb-4 gap-1">
        <Text className="text-text text-2xl font-bold">
          {t("foods.title")}
        </Text>

        <Text className="text-textSecondary text-sm">
          {t("foods.subtitle")}
        </Text>
      </View>

      <SearchField
        value={query}
        onChange={setQuery}
        placeholderKey="foods.search"
      />

      <FoodCategoryFilter
        value={selectedCategory}
        onChange={setSelectedCategory}
      />

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator
            color={palette.primary}
            size="large"
          />
          <Text className="text-textSecondary text-sm mt-4">
            {t("common.loading")}
          </Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-8 gap-4">
          <Ionicons
            name="cloud-offline-outline"
            size={42}
            color={palette.textSecondary}
          />

          <Text className="text-text text-base font-semibold text-center">
            {t("foods.loadError")}
          </Text>

          <Pressable
            onPress={reload}
            accessibilityRole="button"
            className="bg-primary/10 border border-primary rounded-xl px-6 py-3"
          >
            <Text className="text-primary text-sm font-semibold">
              {t("foods.retry")}
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View className="mx-4 py-3 flex-row items-center justify-between border-b border-border">
            <Text className="text-textSecondary text-xs font-medium">
              {t("foods.resultCount")} · {foods.length}
            </Text>

            <Text className="text-textSecondary text-xs">
              {t("foods.per100g")}
            </Text>
          </View>

          <FlatList
            data={foods}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <FoodListItem food={item} />
            )}
            ItemSeparatorComponent={() => (
              <View className="h-px bg-border/40" />
            )}
            ListEmptyComponent={
              <View className="items-center py-16 gap-3">
                <Ionicons
                  name="search-outline"
                  size={38}
                  color={palette.textSecondary}
                />
                <Text className="text-textSecondary text-sm text-center">
                  {t("foods.noResults")}
                </Text>
              </View>
            }
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingBottom: 24,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            initialNumToRender={12}
            maxToRenderPerBatch={10}
            windowSize={5}
          />
        </>
      )}
    </SafeAreaView>
  );
}
