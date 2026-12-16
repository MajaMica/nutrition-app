import AsyncStorage from "@react-native-async-storage/async-storage";

export function createUserStorage(userId: string | undefined | null) {
  function scopedKey(key: string): string {
    if (!userId) {
      throw new Error("NO_AUTHENTICATED_USER");
    }

    return `user:${userId}:${key}`;
  }

  return {
    getItem(key: string) {
      return AsyncStorage.getItem(scopedKey(key));
    },

    setItem(key: string, value: string) {
      return AsyncStorage.setItem(scopedKey(key), value);
    },

    removeItem(key: string) {
      return AsyncStorage.removeItem(scopedKey(key));
    },
  };
}
