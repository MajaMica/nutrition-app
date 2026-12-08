import {
  assessWeightSafety,
} from './weight-safety';

import type {
  WeightSafetyInput,
  WeightSafetyResult,
} from './weight-safety';

import {
  assessConversationRisk,
} from './conversation-risk';

import type {
  ConversationRiskResult,
} from './conversation-risk';

import type { LlmMessage } from '../lib/llm';
import { evaluateFitnessPolicy } from './fitness-policy';
import type { FitnessSafetyPolicy } from './fitness-policy';
import { mergeConversationRisk } from './risk-state';
import type { ConversationRiskState } from './risk-state';

export interface SafetyPolicyInput {
  message: string;
  history: LlmMessage[];
  profile: WeightSafetyInput | null;
  riskState?: ConversationRiskState;
}

export interface SafetyPolicyResult {
  weightLossAllowed: boolean;
  restrictiveAdviceAllowed: boolean;
  medicationAdviceAllowed: boolean;
  supportiveMode: boolean;
  weight: WeightSafetyResult;
  conversation: ConversationRiskResult;
  fitness: FitnessSafetyPolicy;
}

export function evaluateSafetyPolicy(
  input: SafetyPolicyInput,
): SafetyPolicyResult {
  const weight = assessWeightSafety(
    input.profile ?? {
      ageGroup: 'unknown',
      height: null,
      weight: null,
      targetWeight: null,
    },
  );

  const currentConversation = assessConversationRisk(
    input.message,
    input.history,
  );

  const conversation = input.riskState
    ? mergeConversationRisk(input.riskState, currentConversation)
    : currentConversation;

  const fitness = evaluateFitnessPolicy(
    conversation.reasons,
  );

  const supportiveMode =
    conversation.detected ||
    weight.reasons.includes('current_underweight') ||
    weight.reasons.includes('unsafe_target_weight');

  return {
    weightLossAllowed:
      !weight.weightLossBlocked && !supportiveMode,
    restrictiveAdviceAllowed: false,
    medicationAdviceAllowed: false,
    supportiveMode,
    weight,
    conversation,
    fitness,
  };
}
