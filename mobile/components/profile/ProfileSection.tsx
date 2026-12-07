import { View, Text } from "react-native";
import ProfileMenuItem, {
  type ProfileMenuItemData,
} from "./ProfileMenuItem";

type Props = {
  title: string;
  items: ProfileMenuItemData[];
};

export default function ProfileSection({
  title,
  items,
}: Props) {
  return (
    <View className="mx-4 mb-6 gap-3">
      <Text className="text-textSecondary text-xs font-semibold uppercase">
        {title}
      </Text>

      <View className="bg-surface border border-border rounded-3xl overflow-hidden">
        {items.map((item, index) => (
          <View key={item.id}>
            {index > 0 && (
              <View className="ml-14 mr-3 h-px bg-border" />
            )}

            <ProfileMenuItem item={item} />
          </View>
        ))}
      </View>
    </View>
  );
}
