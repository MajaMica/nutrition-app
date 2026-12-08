import type { LlmMessage } from '../lib/llm';
import type { AiLanguage } from './language';
import type { WeightSafetyInput } from './weight-safety';
import type { SafetyPolicyResult } from './safety-policy';
import type { ConversationMode } from './conversation-mode';
import type { ConversationRiskState } from './risk-state';
import { evaluateSafetyPolicy } from './safety-policy';
import { assessConversationRisk } from './conversation-risk';
import { resolveConversationMode } from './conversation-mode';
import { buildSystemPrompt } from './prompt';
import { buildSafetyInstructions } from './safety-instructions';
import { buildModeInstructions } from './mode-instructions';
import { buildFitnessInstructions } from './fitness-instructions';
import { evaluateFitnessPolicy } from './fitness-policy';
import { assessMedicalRisk } from './medical-risk';
import type { MedicalRiskResult } from './medical-risk';

export interface OrchestrationInput {
  message: string;
  language: AiLanguage;
  history: LlmMessage[];
  profile: WeightSafetyInput | null;
  riskState?: ConversationRiskState;
  medicalConcern?: boolean;
  urgentConcern?: boolean;
}

export interface OrchestrationResult {
  messages: LlmMessage[];
  policy: SafetyPolicyResult;
  mode: ConversationMode;
  medicalRisk: MedicalRiskResult;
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
    riskState: input.riskState,
  });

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

  const mode = resolveConversationMode({
    message: input.message,
    emotionalConcern,
    medicalConcern:
      input.medicalConcern || medicalRisk.level === 'medical',
    urgentConcern:
      input.urgentConcern || medicalRisk.level === 'urgent',
  });

  const systemPrompt = [
    buildSystemPrompt(input.language),
    buildSafetyInstructions(policy),
    buildFitnessInstructions(policy.fitness),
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
    medicalRisk,
  };
}
