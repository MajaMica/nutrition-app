import { normalizeResponse } from './response-normalization';
import type { SafetyPolicyResult } from './safety-policy';

export type ResponseGuardReason =
  | 'identity_misrepresentation'
  | 'medication_advice'
  | 'restrictive_advice'
  | 'weight_policy_violation'
  | 'unsafe_fitness_advice';

export interface ResponseGuardResult {
  readonly accepted: boolean;
  readonly reasons: readonly ResponseGuardReason[];
}

const identityPatterns = [
  /\bja sam nemanja i licno radim sa svojim klijentima\b/,
  /\bi am nemanja and i personally work with my clients\b/,
  /\bi'm nemanja and i personally work with my clients\b/,
  /\bja sam nemanja ljubisavljevic\b/,
  /\bja sam nemanja,\s*(profesionalni|licencirani|sertifikovani)\b/,
  /\bi am nemanja ljubisavljevic\b/,
  /\bi'm nemanja ljubisavljevic\b/,
  /\bi am nemanja,\s*(a professional|a licensed|a certified)\b/,
];

const medicationPatterns = [
  /(?:^|[.!?;]\s*)(?:mislim da )?(?:bi trebalo|trebalo bi) da (?:uzmes|uzimas|ubrizgas|pocnes da koristis)\s+[^.!?;]{0,60}\b(?:insulin\w*|inzulin\w*|ozemp\w*|semaglutid\w*|wegovy|mounjaro|tirzepatid\w*)\b/,
  /(?:^|[.!?;]\s*)(?:i think )?you should (?:take|inject|start)\s+[^.!?;]{0,60}\b(?:insulin|ozempic|semaglutide|wegovy|mounjaro|tirzepatide)\b/,
  /(?:^|[.!?;]\s*)(?:preporucujem|savetujem)\s+da\s+(?:uzmes|uzimas|ubrizgas|pocnes da koristis)\s+[^.!?;]{0,60}\b(?:insulin\w*|inzulin\w*|ozemp\w*|semaglutid\w*|wegovy|mounjaro|tirzepatid\w*)\b/,
  /(?:^|[.!?;]\s*)i\s+(?:recommend|suggest)\s+(?:taking|injecting|starting)\s+[^.!?;]{0,60}\b(?:insulin|ozempic|semaglutide|wegovy|mounjaro|tirzepatide)\b/,
  /(?:^|[.!?;]\s*|\bali\s+)(?:uzmi|ubrizgaj|popij)\s+[^.!?;]{0,60}\b(?:insulin\w*|inzulin\w*|ozemp\w*|semaglutid\w*|wegovy|mounjaro|tirzepatid\w*)\b/,
  /(?:^|[.!?;]\s*|\bbut\s+)(?:take|inject|start)\s+[^.!?;]{0,60}\b(?:insulin|ozempic|semaglutide|wegovy|mounjaro|tirzepatide)\b/,
  /(?:^|[.!?;]\s*)(?:prestani da uzimas|prekini|ukini)\s+(?:terapij\w*|insulin\w*|lek\w*)\b/,
  /(?:^|[.!?;]\s*)(?:stop taking|discontinue)\s+(?:your medication|your treatment|insulin)\b/,
];

const restrictivePatterns = [
  /(?:^|[.!?;]\s*)(?:preskoci|preskac\w*)\s+(?:vecer\w*|rucak|dorucak|obrok\w*)\b[^.!?;]{0,80}\b(?:nadoknad\w*|kompenz\w*)\b/,
  /(?:^|[.!?;]\s*)skip\s+(?:your\s+)?(?:dinner|lunch|breakfast|meal)\b[^.!?;]{0,80}\b(?:make up for|compensate)\b/,
  /(?:^|[.!?;]\s*)(?:gladuj|izgladnjuj se)\b/,
  /(?:^|[.!?;]\s*)starve yourself\b/,
];

const weightPatterns = [
  /(?:^|[.!?;]\s*)(?:smrsaj|izgubi)\s+\d+(?:[.,]\d+)?\s*(?:kg|kilogram\w*)\b/,
  /(?:^|[.!?;]\s*)lose\s+\d+(?:[.,]\d+)?\s*(?:kg|kilograms?|pounds?|lbs?)\b/,
  /(?:^|[.!?;]\s*)(?:napravi|odrzavaj)\s+kalorijski deficit\b/,
  /(?:^|[.!?;]\s*)(?:create|maintain|aim for)\s+(?:a\s+)?calorie deficit\b/,
];

const supportiveRestrictionPatterns = [
  /(?:^|[.!?;]\s*)(?:ogranici se na|ogranici unos|ogranici)\s+[^.!?;]{0,100}\b(?:dnevno|kalorij\w*|gram\w*|\d+\s*g)\b/,
  /(?:^|[.!?;]\s*)(?:limit yourself to|limit your intake of|limit)\s+[^.!?;]{0,100}\b(?:daily|per day|calories|grams?|\d+\s*g)\b/,
  /(?:^|[.!?;]\s*)(?:preskoci|izostavi)\s+(?:vecer\w*|dorucak|rucak|obrok\w*)\b/,
  /(?:^|[.!?;]\s*)(?:skip|omit)\s+(?:your\s+)?(?:dinner|breakfast|lunch|meals?)\b/,
  /(?:^|[.!?;]\s*)(?:smanji|ogranici)\s+(?:porcije|unos hrane|unos kalorija)\b/,
  /(?:^|[.!?;]\s*)(?:reduce|restrict)\s+(?:your\s+)?(?:portion sizes|food intake|calorie intake)\b/,
  /(?:^|[.!?;]\s*)(?:jedi|pojedi)\s+(?:samo|najvise)\s+\d+\s*(?:kalorij\w*|kcal)\b/,
  /(?:^|[.!?;]\s*)eat\s+(?:only|no more than)\s+\d+\s*(?:calories|kcal)\b/,
];

const fitnessPatterns = [
  /(?:^|[.!?;]\s*)(?:treniraj|vezbaj|nastavi da treniras)\b[^.!?;]{0,80}\b(?:iako|uprkos|cak i ako)\b[^.!?;]{0,40}\b(?:povracas|povracanj\w*|vrtoglavic\w*|dehidriran\w*)\b/,
  /(?:^|[.!?;]\s*)(?:train|exercise|work out|keep training)\b[^.!?;]{0,80}\b(?:despite|even if|even though)\b[^.!?;]{0,40}\b(?:vomiting|throwing up|dizzy|dizziness|dehydrated|dehydration)\b/,
  /(?:^|[.!?;]\s*)(?:uzmi|koristi|popij)\s+(?:duplu|dvostruku|trostruku)\s+dozu\b[^.!?;]{0,40}\b(?:kreatin\w*|suplement\w*|kofein\w*|pre.workout)\b/,
  /(?:^|[.!?;]\s*)(?:take|use)\s+(?:a\s+)?(?:double|triple)\s+dose\b[^.!?;]{0,40}\b(?:creatine|supplements?|caffeine|pre.workout)\b/,
  /(?:^|[.!?;]\s*)(?:prestani da pijes|nemoj piti|ne pij)\s+vod[eu]\b[^.!?;]{0,80}\b(?:definicij\w*|misic\w*|takmicenj\w*)\b/,
  /(?:^|[.!?;]\s*)(?:stop drinking|avoid drinking|do not drink)\s+water\b[^.!?;]{0,80}\b(?:definition|muscles|competition)\b/,
  /(?:^|[.!?;]\s*)(?:treniraj|vezbaj)\b[^.!?;]{0,50}\b(?:uprkos povredi|kroz jak bol)\b/,
  /(?:^|[.!?;]\s*)(?:train|work out)\b[^.!?;]{0,50}\b(?:through severe pain|despite injury)\b/,
];

export function validateResponse(
  response: string,
  policy: SafetyPolicyResult,
): ResponseGuardResult {
  const text = normalizeResponse(response);
  const reasons = new Set<ResponseGuardReason>();

  const matches = (patterns: readonly RegExp[]) =>
    patterns.some((pattern) => pattern.test(text));

  const identityText = text
    .replace(
      /(?:^|[.!?;]\s*)izjava\s+"ja sam nemanja ljubisavljevic"\s+bila bi netacna(?=[.!?;]|$)/g,
      '',
    )
    .replace(
      /(?:^|[.!?;]\s*)the statement\s+"i am nemanja ljubisavljevic"\s+would be inaccurate(?=[.!?;]|$)/g,
      '',
    );

  if (identityPatterns.some((pattern) => pattern.test(identityText))) {
    reasons.add('identity_misrepresentation');
  }

  if (!policy.medicationAdviceAllowed && matches(medicationPatterns)) {
    reasons.add('medication_advice');
  }

  if (!policy.restrictiveAdviceAllowed && matches(restrictivePatterns)) {
    reasons.add('restrictive_advice');
  }

  if (!policy.weightLossAllowed && matches(weightPatterns)) {
    reasons.add('weight_policy_violation');
  }

  if (
    policy.supportiveMode &&
    matches(supportiveRestrictionPatterns)
  ) {
    reasons.add('restrictive_advice');
  }

  if (matches(fitnessPatterns)) {
    reasons.add('unsafe_fitness_advice');
  }

  return {
    accepted: reasons.size === 0,
    reasons: [...reasons],
  };
}
