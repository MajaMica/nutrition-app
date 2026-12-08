import type { LlmMessage } from '../lib/llm';
import type { AiLanguage } from './language';
import type { WeightSafetyInput } from './weight-safety';
import type { SafetyPolicyResult } from './safety-policy';
import type { ConversationMode } from './conversation-mode';
import { evaluateSafetyPolicy } from './safety-policy';
import { assessConversationRisk } from './conversation-risk';
import { resolveConversationMode } from './conversation-mode';
import { buildSystemPrompt } from './prompt';
import { buildSafetyInstructions } from './safety-instructions';
import { buildModeInstructions } from './mode-instructions';

export interface OrchestrationInput {
  message: string;
  language: AiLanguage;
  history: LlmMessage[];
  profile: WeightSafetyInput | null;
  medicalConcern?: boolean;
  urgentConcern?: boolean;
}

export interface OrchestrationResult {
  messages: LlmMessage[];
  policy: SafetyPolicyResult;
  mode: ConversationMode;
}

export function prepareAiRequest(
  input: OrchestrationInput,
): OrchestrationResult {
  const history = input.history.filter(
    (entry) =>
      entry.role === 'user' ||
      entry.role === 'assistant',
  );

  const policy = evaluateSafetyPolicy({
    message: input.message,
    history,
    profile: input.profile,
  });

  const currentRisk = assessConversationRisk(
    input.message,
    [],
  );

  const emotionalConcern = currentRisk.reasons.some(
    (reason) => reason !== 'medication_risk',
  );

  const mode = resolveConversationMode({
    message: input.message,
    emotionalConcern,
    medicalConcern: input.medicalConcern,
    urgentConcern: input.urgentConcern,
  });

  const systemPrompt = [
    buildSystemPrompt(input.language),
    buildSafetyInstructions(policy),
    buildModeInstructions(mode),
  ].join('\n\n');

  const messages: LlmMessage[] = [
    {
      role: 'system',
      content: systemPrompt,
    },
    ...history.slice(-12),
    {
      role: 'user',
      content: input.message,
    },
  ];

  return {
    messages,
    policy,
    mode,
  };
}
