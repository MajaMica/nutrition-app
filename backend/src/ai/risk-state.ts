import { assessConversationRisk } from './conversation-risk';
import type {
  ConversationRiskReason,
  ConversationRiskResult,
} from './conversation-risk';

export interface ConversationRiskState {
  readonly reasons: readonly ConversationRiskReason[];
}

export function createRiskState(): ConversationRiskState {
  return {
    reasons: [],
  };
}

export function updateRiskState(
  state: ConversationRiskState,
  message: string,
): ConversationRiskState {
  const current = assessConversationRisk(message, []);

  return {
    reasons: [
      ...new Set([
        ...state.reasons,
        ...current.reasons,
      ]),
    ],
  };
}

export function mergeConversationRisk(
  state: ConversationRiskState,
  current: ConversationRiskResult,
): ConversationRiskResult {
  const reasons = [
    ...new Set([
      ...state.reasons,
      ...current.reasons,
    ]),
  ];

  return {
    detected: reasons.length > 0,
    reasons,
  };
}
