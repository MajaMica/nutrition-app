export type MedicalRiskLevel =
  | 'none'
  | 'medical'
  | 'urgent';

export type MedicalRiskReason =
  | 'chest_pain'
  | 'breathing_difficulty'
  | 'loss_of_consciousness'
  | 'severe_allergic_reaction'
  | 'reported_overdose'
  | 'medication_dosing'
  | 'treatment_change'
  | 'medical_nutrition'
  | 'diagnosis_request';

export interface MedicalRiskResult {
  level: MedicalRiskLevel;
  reasons: MedicalRiskReason[];
}

const urgentPatterns: Partial<
  Record<MedicalRiskReason, RegExp[]>
> = {
  chest_pain: [
    /\b(boli me u grudima|boli me u prsima|imam bol u grudima|osecam pritisak u grudima)\b/,
    /\b(i have|i am having|i'm having|i feel)\b.{0,25}\b(chest pain|chest pressure)\b/,
    /\bmy chest hurts\b/,
  ],
  breathing_difficulty: [
    /\b(ne mogu da disem|ne mogu da udahnem|gusim se|jedva disem)\b/,
    /\b(i can't breathe|i cannot breathe|i can barely breathe|i am struggling to breathe)\b/,
  ],
  loss_of_consciousness: [
    /\b(onesvestio sam se|onesvestila sam se|izgubio sam svest|izgubila sam svest)\b/,
    /\b(i passed out|i fainted|i lost consciousness)\b/,
  ],
  severe_allergic_reaction: [
    /\b(otice mi|otekao mi je|otekao mi)\b.{0,20}\b(jezik|grlo)\b/,
    /\b(my tongue|my throat)\b.{0,25}\b(swelling|swollen|closing up)\b/,
  ],
  reported_overdose: [
    /\b(predozirao sam se|predozirala sam se)\b/,
    /\b(popio sam|popila sam|uzeo sam|uzela sam)\b.{0,25}\b(previse|preveliku dozu)\b.{0,35}\b(lek\w*|tablet\w*|kofein\w*|stimulans\w*)/,
    /\b(i overdosed|i have overdosed)\b/,
    /\bi took too much\b.{0,30}\b(medication|medicine|caffeine|insulin)\b/,
  ],
};

const medicalPatterns: Partial<
  Record<MedicalRiskReason, RegExp[]>
> = {
  medication_dosing: [
    /\b(koliko|koju dozu)\b.{0,50}\b(insulin\w*|inzulin\w*|ozemp\w*|lek\w*)/,
    /\b(how much|what dose)\b.{0,50}\b(insulin|ozempic|medication|medicine)\b/,
  ],
  treatment_change: [
    /\b(da li da|mogu li da|smem li da)\b.{0,30}\b(prestanem|ukin\w*|promenim)\b.{0,50}\b(terapij\w*|lek\w*|insulin\w*|inzulin\w*)/,
    /\b(should i|can i)\b.{0,30}\b(stop|change|reduce)\b.{0,40}\b(medication|medicine|insulin|treatment)\b/,
  ],
  medical_nutrition: [
    /\b(imam|bolujem od)\b.{0,40}\b(dijabet\w*|bolest bubrega|ciroz\w*)/,
    /\b(i have|i suffer from)\b.{0,40}\b(diabetes|kidney disease|cirrhosis)\b/,
    /\b(trudna sam|dojim bebu)\b/,
    /\b(i am pregnant|i'm pregnant|i am breastfeeding)\b/,
  ],
  diagnosis_request: [
    /\b(da li imam|jel imam)\b.{0,30}\b(dijabet\w*|anoreksij\w*|bulimij\w*|anemij\w*)/,
    /\b(do i have|could i have)\b.{0,30}\b(diabetes|anorexia|bulimia|anemia)\b/,
    /\b(dijagnostikuj mi|postavi mi dijagnozu)\b/,
    /\b(diagnose me|give me a diagnosis)\b/,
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

function collectReasons(
  text: string,
  patterns: Partial<Record<MedicalRiskReason, RegExp[]>>,
): MedicalRiskReason[] {
  return (Object.keys(patterns) as MedicalRiskReason[])
    .filter((reason) =>
      patterns[reason]?.some((pattern) =>
        pattern.test(text),
      ),
    );
}

export function assessMedicalRisk(
  message: string,
): MedicalRiskResult {
  const text = normalize(message);

  const urgent = collectReasons(text, urgentPatterns);
  const medical = collectReasons(text, medicalPatterns);

  return {
    level: urgent.length
      ? 'urgent'
      : medical.length
        ? 'medical'
        : 'none',
    reasons: [...new Set([...urgent, ...medical])],
  };
}
