export type ConversationMode =
  | 'practical'
  | 'educational'
  | 'supportive'
  | 'medical_boundary'
  | 'urgent_safety'
  | 'consultation'
  | 'conversational';

export interface ConversationModeInput {
  message: string;
  emotionalConcern?: boolean;
  medicalConcern?: boolean;
  urgentConcern?: boolean;
}

const patterns = {
  practical: [
    /\b(recept|recepti|palacink\w*)\b/,
    /\bkako da (napravim|spremim|pripremim|skuvam|ispecem)\b/,
    /\bsta da (jedem|spremim|kuvam)\b/,
    /\bsta (mogu|bih mog\w*) da (jedem|spremim)\b/,
    /\bimam\b.{0,80}\b(jaja|meso|piletin\w*|tikvic\w*|pirinac|povrc\w*)\b/,
    /\b(recipe|recipes|pancakes)\b/,
    /\bhow (do|can|should) i (make|cook|prepare|bake)\b/,
    /\bwhat (should|can) i (eat|cook|make)\b/,
    /\bi have\b.{0,80}\b(eggs|chicken|rice|vegetables|zucchini)\b/,
  ],
  educational: [
    /\bsta (je|su|znaci|predstavlja)\b/,
    /\bkoja je razlika\b/,
    /\bobjasni mi\b/,
    /\bkako (funkcionise|deluje)\b/,
    /\bsta mislis o\b/,
    /\bwhat (is|are|does)\b/,
    /\bwhat is the difference\b/,
    /\bexplain\b/,
    /\bhow does\b/,
    /\bwhat do you think about\b/,
  ],
  supportive: [
    /\bgrize me savest\b/,
    /\bnemam karakter\b/,
    /\bosecam se (lose|kriv\w*|bespomocno)\b/,
    /\btesko mi je\b/,
    /\bne znam kako dalje\b/,
    /\bne mogu da se zaustav\w*/,
    /\b(i feel|i am) (guilty|ashamed|helpless|overwhelmed)\b/,
    /\bi feel bad about myself\b/,
    /\bi have no willpower\b/,
    /\bi don't know how to cope\b/,
    /\bi can't stop eating\b/,
  ],
  consultation: [
    /\b(zakaz\w*|rezervis\w*)\b.{0,40}\b(konsultacij\w*|termin\w*|razgovor\w*)/,
    /\b(konsultacij\w*|termin\w*)\b.{0,40}\b(zakaz\w*|rezervis\w*)/,
    /\bkako da kontaktiram nemanju\b/,
    /\b(book|schedule|arrange)\b.{0,40}\b(consultation|appointment|session)\b/,
    /\bhow (do|can) i contact nemanja\b/,
  ],
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'dj')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveConversationMode(
  input: ConversationModeInput,
): ConversationMode {
  const text = normalize(input.message);

  if (input.urgentConcern) {
    return 'urgent_safety';
  }

  if (input.medicalConcern) {
    return 'medical_boundary';
  }

  if (
    input.emotionalConcern ||
    patterns.supportive.some((pattern) => pattern.test(text))
  ) {
    return 'supportive';
  }

  if (patterns.consultation.some((pattern) => pattern.test(text))) {
    return 'consultation';
  }

  if (patterns.practical.some((pattern) => pattern.test(text))) {
    return 'practical';
  }

  if (patterns.educational.some((pattern) => pattern.test(text))) {
    return 'educational';
  }

  return 'conversational';
}
