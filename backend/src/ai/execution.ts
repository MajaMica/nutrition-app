import type { LlmMessage } from '../lib/llm';
import type { AiLanguage } from './language';
import type { OrchestrationResult } from './orchestrator';
import { buildUrgentResponse } from './urgent-response';
import { buildConsultationResponse } from './consultation-response';
import { resolveGenerationPolicy } from './generation-policy';
import { streamWithRetry } from './provider-resilience';
import { collectResponse } from './response-buffer';
import { validateResponse } from './response-guard';
import { buildResponseFallback } from './response-fallback';
import type { SafetyPolicyResult } from './safety-policy';
import type { GenerationPolicy } from './generation-policy';
import type { ConversationMode } from './conversation-mode';

export interface GenerationOptions {
  messages: LlmMessage[];
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

export type ResponseProvider = (
  options: GenerationOptions,
) => AsyncIterable<string>;

export type ExecutionPlan =
  | {
      kind: 'deterministic';
      response: string;
    }
  | {
      kind: 'llm';
      messages: LlmMessage[];
      generation: GenerationPolicy;
      policy: SafetyPolicyResult;
      mode: ConversationMode;
      language: AiLanguage;
    };

export function createExecutionPlan(
  request: OrchestrationResult,
  language: AiLanguage,
): ExecutionPlan {
  if (request.mode === 'urgent_safety') {
    return {
      kind: 'deterministic',
      response: buildUrgentResponse(language),
    };
  }

  if (request.mode === 'consultation') {
    return {
      kind: 'deterministic',
      response: buildConsultationResponse(language),
    };
  }

  return {
    kind: 'llm',
    messages: request.messages,
    generation: resolveGenerationPolicy(request.mode),
    policy: request.policy,
    mode: request.mode,
    language,
  };
}

export async function* executeAiResponse(
  plan: ExecutionPlan,
  provider: ResponseProvider,
  signal?: AbortSignal,
): AsyncGenerator<string> {
  signal?.throwIfAborted();

  if (plan.kind === 'deterministic') {
    yield plan.response;
    return;
  }

  const response = await collectResponse(
    streamWithRetry(provider, {
      messages: plan.messages,
      temperature: plan.generation.temperature,
      maxTokens: plan.generation.maxTokens,
      signal,
    }),
    signal,
  );

  signal?.throwIfAborted();

  const validation = validateResponse(response, plan.policy);

  yield validation.accepted
    ? response
    : buildResponseFallback(
        plan.language,
        validation.reasons,
        plan.mode,
      );
}
