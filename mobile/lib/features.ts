export const SUPPORT_MESSAGES_FEATURE = "support_messages";

export function parseFeatureKeys(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (feature): feature is string => typeof feature === "string"
  );
}
