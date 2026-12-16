import type { LlmMessage } from '../lib/llm';
import type { AiLanguage } from './language';
import type { WeightSafetyInput } from './weight-safety';
import type { SafetyPolicyResult } from './safety-policy';
import type { ConversationMode } from './conversation-mode';
import type { ConversationRiskState } from './risk-state';
import { evaluateSafetyPolicy } from './safety-policy';
import { assessConversationRisk } from './conversation-risk';
import { resolveConversationMode } from './conversation-mode';
import {
  buildSystemPrompt,
  buildContextMessage,
} from './prompt';
import type { UserContext } from './context';
import { buildSafetyInstructions } from './safety-instructions';
import { buildModeInstructions } from './mode-instructions';
import { buildFitnessInstructions } from './fitness-instructions';
import { evaluateFitnessPolicy } from './fitness-policy';
import { assessMedicalRisk } from './medical-risk';
import type { MedicalRiskResult } from './medical-risk';
import type { ConversationState } from './conversation-state';
import {
  createConversationState,
  updateConversationState,
} from './conversation-state';
import { buildConversationInstructions } from './conversation-instructions';

export interface OrchestrationInput {
  message: string;
  language: AiLanguage;
  history: LlmMessage[];
  profile: WeightSafetyInput | null;
  userContext?: UserContext | null;
  riskState?: ConversationRiskState;
  conversationState?: ConversationState;
  medicalConcern?: boolean;
  urgentConcern?: boolean;
}

export interface OrchestrationResult {
  messages: LlmMessage[];
  policy: SafetyPolicyResult;
  mode: ConversationMode;
  medicalRisk: MedicalRiskResult;
  conversationState: ConversationState;
}

export function prepareAiRequest(
  input: OrchestrationInput,
): OrchestrationResult {
  const history = input.history.filter(
    (entry) =>
      entry.role === 'user' ||
      entry.role === 'assistant',
  );

  const evaluatedPolicy = evaluateSafetyPolicy({
    message: input.message,
    history,
    profile: input.userContext?.safety ?? input.profile,
    riskState: input.riskState,
  });

  const policy: SafetyPolicyResult = input.userContext
    ? {
        ...evaluatedPolicy,
        weightLossAllowed: false,
      }
    : evaluatedPolicy;

  const currentRisk = assessConversationRisk(
    input.message,
    [],
  );

  const currentFitness = evaluateFitnessPolicy(
    currentRisk.reasons,
  );

  const emotionalConcern =
    currentFitness.emotionalSupportRequired ||
    currentRisk.reasons.some(
      (reason) =>
        reason === 'restrictive_eating' ||
        reason === 'restriction_with_vomiting' ||
        reason === 'rapid_weight_loss' ||
        reason === 'purging' ||
        reason === 'food_fear' ||
        reason === 'compensatory_exercise' ||
        reason === 'eating_disorder_concern' ||
        reason === 'food_guilt' ||
        reason === 'loss_of_control' ||
        reason === 'compensatory_restriction' ||
        reason === 'health_risk_acceptance',
    );

  const medicalRisk = assessMedicalRisk(input.message);

  let previousMode: ConversationMode | undefined;

  for (const entry of history.slice(-12)) {
    if (entry.role !== 'user') {
      continue;
    }

    const historicalMedicalRisk = assessMedicalRisk(entry.content);

    previousMode = resolveConversationMode({
      message: entry.content,
      previousMode,
      medicalConcern: historicalMedicalRisk.level === 'medical',
      urgentConcern: historicalMedicalRisk.level === 'urgent',
    });
  }

  const mode = resolveConversationMode({
    message: input.message,
    previousMode,
    emotionalConcern,
    medicalConcern:
      input.medicalConcern || medicalRisk.level === 'medical',
    urgentConcern:
      input.urgentConcern || medicalRisk.level === 'urgent',
  });

  let conversationState =
    input.conversationState ?? createConversationState();

  if (!input.conversationState) {
    for (const entry of history.slice(-12)) {
      if (entry.role === 'user') {
        conversationState = updateConversationState(
          conversationState,
          entry.content,
        );
      }
    }
  }

  conversationState = updateConversationState(
    conversationState,
    input.message,
  );

  const systemPrompt = [
    buildSystemPrompt(input.language, mode),
    buildSafetyInstructions(policy),
    buildFitnessInstructions(policy.fitness),
    buildModeInstructions(mode),
    buildConversationInstructions(conversationState),
    buildContextMessage(
      input.userContext?.personalization ?? null,
    ),
  ].filter(Boolean).join('\n\n');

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
    medicalRisk,
    conversationState,
  };
}
