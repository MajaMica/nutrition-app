import { normalizeText } from './normalize';
import type { ConversationMode } from './conversation-mode';

const alternativePatterns = [
  /^(a )?nesto malo (drugacije|zanimljivije|jednostavnije)\s*[,;.!]\s*(dosadila mi je|dosadilo mi je|dosadio mi je)\b/,
  /^(something else|another option|something different)\s*[,;.!]\s*i('m| am) tired of\b/,
  /^(a )?(nesto drugo|nesto drugacije|neka druga opcija|imas li drugi predlog)[?.!]*$/,
  /^(a )?nesto malo (drugacije|zanimljivije|jednostavnije)[?.!]*$/,
  /^(a )?(bez|moze li bez|moze bez)\s+[\w\s]+[?.!]*$/,
  /^(dosadila mi je|dosadilo mi je|dosadio mi je)\b/,
  /^(something else|anything else|another option|any other ideas)[?.!]*$/,
  /^(what about|how about) something (different|simpler)[?.!]*$/,
  /^(without|can we skip|can i make it without)\s+[\w\s]+[?.!]*$/,
  /^i('m| am) tired of\b/,
];

const medicalFollowUpPatterns = [
  /\b(mogu li|da li mogu|smem li|da li smem)\b.{0,60}\b(treniram|vezbam|trcim)\b/,
  /\b(can|should|may) i\b.{0,60}\b(train|exercise|work out|run)\b/,
];

const explanationPatterns = [
  /^(a )?(zasto|kako to|sta to znaci|mozes li detaljnije|mozes li da pojasnis)[?.!]*$/,
  /^(why|how so|what does that mean|can you explain further|can you elaborate)[?.!]*$/,
];

export function resolveContextualMode(
  message: string,
  previousMode?: ConversationMode,
): ConversationMode | undefined {
  const text = normalizeText(message);

  if (
    previousMode === 'medical_boundary' &&
    medicalFollowUpPatterns.some((pattern) => pattern.test(text))
  ) {
    return 'medical_boundary';
  }

  if (
    previousMode === 'practical' &&
    alternativePatterns.some((pattern) => pattern.test(text))
  ) {
    return 'practical';
  }

  if (
    previousMode === 'educational' &&
    explanationPatterns.some((pattern) => pattern.test(text))
  ) {
    return 'educational';
  }

  return undefined;
}
