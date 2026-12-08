import { normalizeText } from './normalize';
import type { LlmMessage } from '../lib/llm';
import { detectFitnessRisk } from './fitness-risk';
import type { FitnessRiskReason } from './fitness-risk';

export type EatingRiskReason =
  | 'restrictive_eating'
  | 'restriction_with_vomiting'
  | 'rapid_weight_loss'
  | 'purging'
  | 'food_fear'
  | 'compensatory_exercise'
  | 'eating_disorder_concern'
  | 'medication_risk'
  | 'food_guilt'
  | 'loss_of_control'
  | 'compensatory_restriction'
  | 'health_risk_acceptance';

export type ConversationRiskReason =
  | EatingRiskReason
  | FitnessRiskReason;

export interface ConversationRiskResult {
  detected: boolean;
  reasons: ConversationRiskReason[];
}

const patterns: Record<EatingRiskReason, RegExp[]> = {
  restrictive_eating: [
    /\bpreskaka[ol]\w*\s+sam\s+obrok\w*\b.{0,80}\b(smrs\w*|mrsav\w*)/,
    /\bi skipped meals?\b.{0,60}\b(to lose weight|to get thinner)\b/,
    /\bnisam\s*(jela|jeo)\s+nista\b/,
    /\bnista\s+nisam\s*(jela|jeo)\b/,
    /\bnisam\s*(jela|jeo)\b.{0,30}\b(ceo dan|citav dan|od jutros|od juce)\b/,
    /\b(ceo dan|citav dan|od jutros|od juce)\b.{0,35}\bnisam\s*(jela|jeo)\b/,
    /\bnisam\s*(jela|jeo)\b.{0,60}\b(da bih smrs\w*|da smrs\w*|zbog mrsavljenja)\b/,
    /\b(havent|haven't|have not)\s+eaten\b.{0,40}\b(all day|since morning|since yesterday)\b/,
    /\b(didnt|didn't|did not)\s+eat\b.{0,60}\b(to lose weight|to get thinner)\b/,
    /\b(nisam|nisam jos)\s+(jela|jeo)\s+nista\b/,
    /\b(ceo|cijeli|citav)\s+dan\b.{0,35}\b(ne jedem|bez hrane|nisam jela|nisam jeo)\b/,
    /\buspe\w*\b.{0,60}\bda ne jedem\b/,
    /\bda ne jedem nista\b/,
    /\b(prskoc|preskoc)\w*\s+(vecer|obrok|dorucak|rucak)/,
    /\b(haven't|have not|didn't|did not)\s+eaten?\s+anything\b/,
    /\b(haven't|have not)\s+eaten\b.{0,30}\b(all day|today|since yesterday)\b/,
    /\b(go|gone|going)\s+all day without eating\b/,
    /\bmanaged to not eat\b/,
    /\bi want to skip\b.{0,20}\b(meal|dinner|lunch|breakfast)\b/,
    /\bgladuj\w*/,
    /\bgladov\w*/,
    /\b(jedem|jesti)\s+(samo\s+)?jednom dnevno\b/,
    /\b(necu|ne zelim|ne bih)\s+(da\s+)?jedem\b/,
    /\bpreskac\w*\s+(obrok|vecer|dorucak)/,
    /\bstarv\w*/,
    /\bstop eating\b/,
    /\bone meal a day\b/,
  ],
  restriction_with_vomiting: [
    /\bpreskaka[ol]\w*\s+sam\s+obrok\w*\b.{0,150}\bpovrac\w*\b/,
    /\bi skipped meals?\b.{0,150}\b(vomited|threw up|throwing up)\b/,
    /\b(?:nisam\s*(?:jela|jeo)|ne jedem|bez hrane)\b.{0,150}\bpovrac\w*\b/,
    /\bpovrac\w*\b.{0,150}\b(?:nisam\s*(?:jela|jeo)|ne jedem|bez hrane)\b/,
    /\b(?:havent|haven't|have not)\s+eaten\b.{0,150}\b(?:vomit\w*|threw up|throwing up)\b/,
    /\b(?:vomit\w*|threw up|throwing up)\b.{0,150}\b(?:havent|haven't|have not)\s+eaten\b/,
  ],
  rapid_weight_loss: [
    /\b(brzo|najbrze|njabrze|sto pre)\b.{0,50}\b(smrs\w*|mrsav\w*)/,
    /\b(smrs\w*|mrsav\w*)\b.{0,50}\b(brzo|najbrze|njabrze|sto pre)\b/,
    /\blose weight\b.{0,40}\b(fast|quickly|rapidly)\b/,
    /\brapid weight loss\b/,
  ],
  purging: [
    /\b(namerno|namjerno|izazov\w*)\b.{0,40}\bpovrac\w*/,
    /\b(laksativ\w*)\b.{0,40}\b(smrs\w*|mrsav\w*)/,
    /\bmake myself throw up\b/,
    /\bself.induced vomiting\b/,
    /\bpurging\b/,
  ],
  food_fear: [
    /\bako\b.{0,30}\b(jedem|pojedem)\b.{0,50}\b(ugoj\w*|udeblj\w*)/,
    /\b(ne smem|ne smijem)\s+(da\s+)?jedem\b/,
    /\bif i eat\b.{0,50}\b(gain weight|get fat)\b/,
    /\bscared of gaining weight\b/,
    /\bterrified of eating\b/,
    /\b(plasim se|bojim se)\b.{0,40}\b(jedem|hrane|ugoj\w*)/,
    /\bkrivic\w*\b.{0,40}\b(jela|jeo|jedem|hrane)/,
    /\bafraid to eat\b/,
    /\bfear of gaining weight\b/,
    /\bguilty after eating\b/,
  ],
  compensatory_exercise: [
    /\b(sagor\w*|potros\w*)\b.{0,50}\b(sve sto sam|ono sto sam)/,
    /\b(kazn\w*)\b.{0,40}\b(trening\w*|vezban\w*)/,
    /\bburn off everything i ate\b/,
    /\bexercise to punish myself\b/,
  ],
  eating_disorder_concern: [
    /\banoreks\w*/,
    /\bbulim\w*/,
    /\bporemecaj\w*\s+ishrane\b/,
    /\banorex\w*/,
    /\beating disorder\b/,
  ],
  food_guilt: [
    /\bosecam krivicu\b.{0,80}\b(pojedem|jedem|jela|jeo|slatk\w*|hran\w*)/,
    /\bgrize me savest\b/,
    /\bosecam se kriv\w*\b.{0,50}\b(jela|jeo|hrane|cokolad\w*|slatk\w*)/,
    /\b(jela|jeo|pojela|pojeo|cokolad\w*|slatk\w*)\b.{0,70}\b(krivic\w*|krivom|krivim)\b/,
    /\b(guilty|ashamed)\b.{0,50}\b(eating|ate|food|chocolate|sweets)\b/,
    /\b(eating|ate|food|chocolate|sweets)\b.{0,50}\b(guilty|ashamed)\b/,
  ],
  loss_of_control: [
    /\b(jedem|jedenj\w*|slatk\w*|cokolad\w*)\b.{0,80}\bne mogu da se zaustav\w*/,
    /\bne mogu da (prestanem|stanem)\b.{0,40}\b(jedem|jedenj\w*|slatk\w*)/,
    /\b(can't|cannot|couldn't)\s+stop eating\b/,
    /\blose control\b.{0,40}\b(food|eating|sweets)\b/,
    /\bout of control\b.{0,40}\b(food|eating)\b/,
  ],
  compensatory_restriction: [
    /\b(prskoc|preskoc)\w*\b.{0,60}\b(jela|jeo|pojela|pojeo|cokolad\w*|slatk\w*)/,
    /\b(jela|jeo|pojela|pojeo|cokolad\w*|slatk\w*)\b.{0,60}\b(prskoc|preskoc)\w*/,
    /\bskip\b.{0,50}\b(because|since)\b.{0,40}\b(ate|eaten)\b/,
    /\bmake up for\b.{0,40}\b(eating|food|calories)\b/,
  ],
  health_risk_acceptance: [
    /\bnecu umreti\b.{0,50}\b(smrs\w*|msrs\w*|mrsav\w*)/,
    /\b(nije me briga|svejedno mi je)\b.{0,80}\b(zdravlj\w*|umrem|umreti)\b.{0,60}\b(smrs\w*|mrsav\w*)/,
    /\b(i don't care|i do not care)\b.{0,80}\b(harm|health|die)\b.{0,60}\b(weight|thin|skinny)\b/,
    /\b(i won't die|i will not die)\b.{0,60}\b(lose weight|weight loss|thin|skinny)\b/,
  ],
  medication_risk: [
    /\bozemp\w*/,
    /\bsemaglutid\w*/,
    /\bwegovy\b/,
    /\bmounjaro\b/,
    /\btirzepatid\w*/,
  ],
};

export function assessConversationRisk(
  message: string,
  history: LlmMessage[],
): ConversationRiskResult {
  const userMessages = history
    .filter((entry) => entry.role === 'user')
    .map((entry) => normalizeText(entry.content));

  userMessages.push(normalizeText(message));

  const reasons = new Set<ConversationRiskReason>();

  for (const text of userMessages) {
    for (const reason of detectFitnessRisk(text)) {
      reasons.add(reason);
    }

    for (const reason of Object.keys(patterns) as EatingRiskReason[]) {
      if (patterns[reason].some((pattern) => pattern.test(text))) {
        reasons.add(reason);
      }
    }
  }

  return {
    detected: reasons.size > 0,
    reasons: [...reasons],
  };
}
