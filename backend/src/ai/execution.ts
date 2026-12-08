import type { LlmMessage } from '../lib/llm';
import type { AiLanguage } from './language';
import type { OrchestrationResult } from './orchestrator';
import { buildUrgentResponse } from './urgent-response';
import { buildConsultationResponse } from './consultation-response';

export interface GenerationOptions {
  messages: LlmMessage[];
  temperature?: number;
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

  for await (const chunk of provider({
    messages: plan.messages,
    temperature: 0.4,
    signal,
  })) {
    signal?.throwIfAborted();
    yield chunk;
  }
}
