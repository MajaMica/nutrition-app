import type { ConversationMode } from './conversation-mode';

export type GenerativeMode = Exclude<
  ConversationMode,
  'urgent_safety' | 'consultation'
>;

export interface GenerationPolicy {
  readonly temperature: number;
  readonly maxTokens: number;
}

const tokenBudgets: Record<GenerativeMode, number> = {
  conversational: 1024,
  practical: 1536,
  educational: 1536,
  supportive: 2048,
  medical_boundary: 2048,
};

export function resolveGenerationPolicy(
  mode: GenerativeMode,
): GenerationPolicy {
  return {
    temperature: 0.4,
    maxTokens: tokenBudgets[mode],
  };
}
