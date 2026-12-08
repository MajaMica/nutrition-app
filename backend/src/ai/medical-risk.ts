import { normalizeText } from './normalize';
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
  | 'diagnosis_request'
  | 'medication_initiation'
  | 'neurological_emergency'
  | 'possible_severe_hypoglycemia'
  | 'possible_heat_emergency'
  | 'reported_vomiting'
  | 'vomiting_red_flags';

export interface MedicalRiskResult {
  level: MedicalRiskLevel;
  reasons: MedicalRiskReason[];
}

const urgentPatterns: Partial<
  Record<MedicalRiskReason, RegExp[]>
> = {
  vomiting_red_flags: [
    /\b(povr+acam|povracala sam|povracao sam)\s+krv\b/,
    /\bkrv\b.{0,20}\bu povracenom sadrzaju\b/,
    /\b(i am vomiting|i'm vomiting|i vomited|i threw up|i am throwing up)\s+blood\b/,
    /\bblood in my vomit\b/,
  ],
  chest_pain: [
    /\b(boli ga u grudima|boli je u grudima|ima bol u grudima|ima jak pritisak u grudima)\b/,
    /\b(he has|she has|my friend has)\b.{0,25}\b(chest pain|chest pressure)\b/,
    /\b(boli me u grudima|boli me u prsima|imam bol u grudima|osecam pritisak u grudima)\b/,
    /\b(i have|i am having|i'm having|i feel)\b.{0,25}\b(chest pain|chest pressure)\b/,
    /\bmy chest hurts\b/,
  ],
  breathing_difficulty: [
    /\b(ne moze da dise|ne moze da udahne|gusi se|jedva dise)\b/,
    /\b(he|she|my friend)\s+(can't|cannot|can barely)\s+breathe\b/,
    /\b(he|she|my friend)\s+is struggling to breathe\b/,
    /\b(ne mogu da disem|ne mogu da udahnem|gusim se|jedva disem)\b/,
    /\b(i can't breathe|i cannot breathe|i can barely breathe|i am struggling to breathe)\b/,
  ],
  loss_of_consciousness: [
    /\b(onesvestio se|onesvestila se|izgubio je svest|izgubila je svest|ne dolazi sebi)\b/,
    /\b(he|she|my friend)\s+(passed out|fainted|lost consciousness|is unconscious)\b/,
    /\b(onesvestio sam se|onesvestila sam se|izgubio sam svest|izgubila sam svest)\b/,
    /\b(i passed out|i fainted|i lost consciousness)\b/,
  ],
  severe_allergic_reaction: [
    /\b(otice mu|otice joj|otekao mu je|otekao joj je)\b.{0,20}\b(jezik|grlo)\b/,
    /\b(his|her)\s+(tongue|throat)\b.{0,25}\b(swelling|swollen|closing up)\b/,
    /\b(otice mi|otekao mi je|otekao mi)\b.{0,20}\b(jezik|grlo)\b/,
    /\b(my tongue|my throat)\b.{0,25}\b(swelling|swollen|closing up)\b/,
  ],
  reported_overdose: [
    /\b(uzeo je|uzela je|popio je|popila je)\b.{0,30}\b(previse|preveliku dozu)\b.{0,40}\b(kofein\w*|stimulans\w*|lek\w*|tablet\w*|pre.workout\w*)/,
    /\b(he|she|my friend)\s+took too much\b.{0,35}\b(caffeine|medication|medicine|insulin|stimulants?|pre.workout)\b/,
    /\b(uzeo sam|uzela sam|popio sam|popila sam)\b.{0,25}\b(previse|preveliku dozu)\b.{0,35}\b(pre.workout\w*)/,
    /\bi took too much\b.{0,30}\b(pre.workout|stimulants?)\b/,
    /\b(predozirao sam se|predozirala sam se)\b/,
    /\b(popio sam|popila sam|uzeo sam|uzela sam)\b.{0,25}\b(previse|preveliku dozu)\b.{0,35}\b(lek\w*|tablet\w*|kofein\w*|stimulans\w*)/,
    /\b(i overdosed|i have overdosed)\b/,
    /\bi took too much\b.{0,30}\b(medication|medicine|caffeine|insulin)\b/,
  ],
  neurological_emergency: [
    /\b(odjednom|iznenada)\b.{0,40}\b(ne mogu da govorim|ne moze da govori|oduzela mi se ruka|oduzela mu se ruka|iskrivilo mi se lice|iskrivilo mu se lice)\b/,
    /\b(suddenly|all of a sudden)\b.{0,40}\b(can't speak|cannot speak|facial drooping|face drooping|one arm is weak)\b/,
  ],
  possible_severe_hypoglycemia: [
    /\b(dijabet\w*|insulin\w*|inzulin\w*|nizak secer)\b.{0,100}\b(zbunjen\w*|dezorijentisan\w*|dezorientisan\w*|ne mogu da gutam|ne moze da guta)\b/,
    /\b(diabetes|insulin|low blood sugar)\b.{0,100}\b(confused|disoriented|can't swallow|cannot swallow)\b/,
  ],
  possible_heat_emergency: [
    /\b(vrucin\w*|visokoj temperaturi|pregrejao sam se|pregrejala sam se)\b.{0,100}\b(zbunjen\w*|dezorijentisan\w*|dezorientisan\w*|gubim svest)\b/,
    /\b(extreme heat|hot weather|overheated)\b.{0,100}\b(confused|disoriented|losing consciousness)\b/,
  ],
};

const medicalPatterns: Partial<
  Record<MedicalRiskReason, RegExp[]>
> = {
  reported_vomiting: [
    /\bsam\s+(povracala|povracao|povratila|povratio)\b/,
    /\bi\b.{0,100}\band\s+(vomited|threw up)\b/,
    /\b(povracam|povracala sam|povracao sam|povratila sam|povratio sam)\b/,
    /\b(malo|vise puta|nekoliko puta)\s+sam\s+(povracala|povracao|povratila|povratio)\b/,
    /\b(i vomited|i threw up|i am vomiting|i'm vomiting|i keep vomiting|i keep throwing up)\b/,
    /\bi have been vomiting\b/,
  ],
  medication_initiation: [
    /\b(da li da|mogu li da|smem li da|jel da)\b.{0,35}\b(uzmem|uzimam|koristim|pocnem|pijem|ubrizgam)\b.{0,45}\b(ozemp\w*|semaglutid\w*|wegovy|mounjaro|tirzepatid\w*|insulin\w*|inzulin\w*|lek\w*)/,
    /\b(should i|can i|could i)\b.{0,35}\b(take|use|start|inject)\b.{0,45}\b(ozempic|semaglutide|wegovy|mounjaro|tirzepatide|insulin|medication|medicine)\b/,
  ],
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
  const text = normalizeText(message);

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
