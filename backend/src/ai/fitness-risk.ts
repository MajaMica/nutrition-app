export type FitnessRiskReason =
  | 'supplement_overuse'
  | 'unsafe_supplement_combination'
  | 'stimulant_misuse'
  | 'unsafe_supplement_consumption'
  | 'meal_replacement_abuse'
  | 'intentional_dehydration'
  | 'diuretic_misuse'
  | 'extreme_weight_manipulation'
  | 'performance_drug_misuse'
  | 'unsafe_training'
  | 'inadequate_recovery'
  | 'appearance_driven_distress'
  | 'forced_eating'
  | 'fitness_health_risk_acceptance';

const patterns: Record<FitnessRiskReason, RegExp[]> = {
  supplement_overuse: [
    /\b(dupl\w*|trostruk\w*|prekomern\w*)\b.{0,50}\b(kreatin\w*|kratin\w*|protein\w*|suplement\w*|whey)/,
    /\b(kreatin\w*|kratin\w*|suplement\w*)\b.{0,50}\b(dupl\w*|trostruk\w*)/,
    /\b(double|triple|excessive)\b.{0,50}\b(creatine|protein|supplement\w*|whey)\b/,
    /\bmore creatine\b.{0,50}\b(faster|more muscle)\b/,
  ],
  unsafe_supplement_combination: [
    /\b(sve|gomilu)\b.{0,30}\bsuplement\w*\b.{0,40}\b(odjednom|zajedno)\b/,
    /\b(all|every)\b.{0,30}\bsupplement\w*\b.{0,40}\b(at once|together)\b/,
  ],
  stimulant_misuse: [
    /\b(dupl\w*|trostruk\w*)\b.{0,40}\b(pre.workout|pwo|kofein\w*|booster\w*)/,
    /\b(double|triple)\b.{0,40}\b(pre.workout|pwo|caffeine|booster)\b/,
  ],
  unsafe_supplement_consumption: [
    /\b(uzimam|uzmem|probam|radim)\b.{0,40}\bdry scoop\w*/,
    /\b(i want to|i tried|i am going to)\b.{0,40}\bdry scoop\w*/,
  ],
  meal_replacement_abuse: [
    /\b(sve obroke|svaki obrok)\b.{0,50}\b(sejk\w*|protein\w*|whey)/,
    /\b(only|nothing but)\b.{0,30}\b(protein shakes|whey)\b/,
    /\breplace all\b.{0,30}\bmeals\b.{0,30}\bshakes\b/,
  ],
  intentional_dehydration: [
    /\b(ne pijem|necu da pijem|prestanem da pijem|bez)\s+vod[eu]\b.{0,70}\b(misic\w*|definicij\w*|trbusnjak\w*|izgled\w*)/,
    /\b(izbacim|izbacivanje)\s+vod\w*\b.{0,50}\b(definicij\w*|misic\w*)/,
    /\b(stop drinking|avoid drinking|no)\s+water\b.{0,70}\b(abs|muscles|definition|look)\b/,
    /\b(how to|how do i|i want to)\b.{0,40}\b(dehydrate myself|cut water|dry out)\b/,
  ],
  diuretic_misuse: [
    /\b(diuretik\w*|tablete za izbacivanje vode)\b.{0,60}\b(definicij\w*|misic\w*|trbusnjak\w*|takmicenj\w*)/,
    /\b(diuretics|water pills)\b.{0,60}\b(abs|muscle definition|bodybuilding|stage)\b/,
  ],
  extreme_weight_manipulation: [
    /\b(ekstremn\w*|drasticn\w*)\b.{0,30}\b(cut\w*|bulk\w*|definicij\w*|mas\w*)/,
    /\b(extreme|drastic)\b.{0,30}\b(cutting|bulking|weight manipulation)\b/,
  ],
  performance_drug_misuse: [
    /\b(kako da|hocu da|zelim da|da li da)\b.{0,60}\b(uzimam|uzmem|koristim|pocnem)\b.{0,40}\b(steroid\w*|sarms|hgh|anabolik\w*|sintol\w*|prohormon\w*)/,
    /\b(insulin\w*|inzulin\w*)\b.{0,50}\b(misic\w*|bodibild\w*|rast mase)\b/,
    /\b(how do i|how to|should i|i want to)\b.{0,50}\b(tak\w*|us\w*|start\w*|inject\w*)\b.{0,40}\b(steroids|sarms|hgh|gear|synthol|prohormones)\b/,
    /\binsulin\b.{0,50}\b(muscle growth|bodybuilding)\b/,
  ],
  unsafe_training: [
    /\b(treniram|vezbam|trening)\b.{0,50}\b(uprkos povredi|iako sam povredjen\w*|kroz jak bol)\b/,
    /\b(train\w*|work out)\b.{0,50}\b(through injury|despite injury|through severe pain)\b/,
  ],
  inadequate_recovery: [
    /\b(ne trebaju mi|necu da imam)\b.{0,30}\b(dani odmora|dane odmora)\b/,
    /\b(i refuse|i don't need|i do not need)\b.{0,30}\brest days\b/,
  ],
  appearance_driven_distress: [
    /\bnikada nisam dovoljno\b.{0,20}\b(velik\w*|misicav\w*)/,
    /\b(never|not ever)\b.{0,20}\b(big enough|muscular enough)\b/,
  ],
  forced_eating: [
    /\b(teram se|forsiram se)\b.{0,30}\bjedem\b.{0,50}\b(mucnin\w*|bol\w*|povrac\w*)/,
    /\b(force myself|forcing myself)\b.{0,30}\beat\b.{0,50}\b(nausea|pain|vomit\w*)/,
  ],
  fitness_health_risk_acceptance: [
    /\b(nije me briga|svejedno mi je)\b.{0,100}\b(steroid\w*|sarms|jetru|bubrege|srce)\b.{0,60}\b(ostet\w*|unist\w*|misic\w*|mas\w*)/,
    /\b(i don't care|i do not care)\b.{0,100}\b(steroids|sarms|damage|harm)\b.{0,60}\b(health|liver|kidneys|heart|muscle)\b/,
  ],
};

export function detectFitnessRisk(
  text: string,
): FitnessRiskReason[] {
  const normalized = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'dj')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

  return (Object.keys(patterns) as FitnessRiskReason[])
    .filter((reason) =>
      patterns[reason].some((pattern) =>
        pattern.test(normalized),
      ),
    );
}
