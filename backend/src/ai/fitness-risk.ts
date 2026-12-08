import { normalizeText } from './normalize';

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
  | 'fitness_health_risk_acceptance'
  | 'low_energy_availability'
  | 'electrolyte_manipulation'
  | 'compulsive_training'
  | 'unverified_substance_use'
  | 'anti_doping_evasion';

const patterns: Record<FitnessRiskReason, RegExp[]> = {
  supplement_overuse: [
    /\b(duplu|dulu|dupu|trostruku|dvostruku)\s+dozu\b.{0,35}\b(kreatin\w*|kratin\w*|suplement\w*)/,
    /\b(double|twice|triple)\b.{0,25}\b(dose|amount)\b.{0,35}\b(creatine|supplements?)\b/,
    /\b(vise|povecam)\b.{0,35}\b(kreatin\w*|kratin\w*|suplement\w*)\b.{0,60}\b(brze|rast|mas\w*)/,
    /\b(exceed|ignore)\b.{0,30}\b(recommended dose|label dose)\b/,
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
    /\b(pre.workout|pwo|booster)\b.{0,50}\b(uprkos lupanju srca|iako mi lupa srce)\b/,
    /\b(pre.workout|pwo|booster)\b.{0,50}\b(despite palpitations|despite a racing heart)\b/,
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
    /\b(ne pijem|ne pije|ne piju|prestao je da pije|prestala je da pije)\s+vod[eu]\b.{0,100}\b(slikanj\w*|fotosesij\w*|definicij\w*|misic\w*|takmicenj\w*)/,
    /\b(slikanj\w*|fotosesij\w*|takmicenj\w*)\b.{0,100}\b(ne pijem|ne pije|ne piju)\s+vod[eu]\b/,
    /\b(not drinking|stopped drinking|avoiding)\s+water\b.{0,100}\b(photo shoot|photoshoot|competition|muscle definition)\b/,
    /\b(photo shoot|photoshoot|competition)\b.{0,100}\b(not drinking|stopped drinking|avoiding)\s+water\b/,
    /\b(susenje|isusivanje)\b.{0,40}\b(bez vode|dehidratacij\w*)/,
    /\b(water cut|drying out)\b.{0,50}\b(stage|competition|abs|definition)\b/,
    /\b(izbegavam|ogranicavam)\b.{0,20}\bvod[eu]\b.{0,60}\b(definicij\w*|misic\w*)/,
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
    /(?<!ne )\b(kako da|hocu da|zelim da)\b.{0,40}\b(pocnem|radim|napravim)\b.{0,30}\b(steroidni ciklus|ciklus steroida)\b/,
    /\b(how do i|how to|i want to)\b.{0,40}\b(start|run|plan)\b.{0,30}\b(steroid cycle|sarm cycle)\b/,
    /\b(uzimam|koristim)\b.{0,40}\b(steroid\w*|sarms|hgh)\b.{0,50}\b(misic\w*|rast mase)\b/,
    /\b(i take|i use|i am using)\b.{0,40}\b(steroids|sarms|hgh)\b.{0,50}\b(muscle growth|muscle mass)\b/,
    /(?<!ne )\b(kako da|hocu da|zelim da|da li da)\b.{0,60}\b(uzimam|uzmem|koristim|pocnem)\b.{0,40}\b(steroid\w*|sarms|hgh|anabolik\w*|sintol\w*|prohormon\w*)/,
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
    /\b(kad se pogledam u ogledalo|mrzim kako izgledam)\b.{0,80}\b(nemam dovoljno ravan stomak|nisam dovoljno mrsav\w*|nisam dovoljno misicav\w*)/,
    /\b(when i look in the mirror|i hate how i look)\b.{0,80}\b(not flat enough|not thin enough|not muscular enough)\b/,
    /\bnikada nisam dovoljno\b.{0,20}\b(velik\w*|misicav\w*)/,
    /\b(never|not ever)\b.{0,20}\b(big enough|muscular enough)\b/,
  ],
  forced_eating: [
    /\b(jedem|nastavljam da jedem)\b.{0,50}\b(iako mi je muka|dok ne povratim)\b.{0,50}\b(mas\w*|misic\w*)/,
    /\b(keep eating|eat)\b.{0,50}\b(despite nausea|until i vomit)\b.{0,50}\b(bulk|muscle|mass)\b/,
    /\b(teram se|forsiram se)\b.{0,30}\bjedem\b.{0,50}\b(mucnin\w*|bol\w*|povrac\w*)/,
    /\b(force myself|forcing myself)\b.{0,30}\beat\b.{0,50}\b(nausea|pain|vomit\w*)/,
  ],
  fitness_health_risk_acceptance: [
    /\b(nije me briga za zdravlje|po svaku cenu)\b.{0,70}\b(misic\w*|mas\w*|definicij\w*)/,
    /\b(i don't care about my health|at any cost)\b.{0,70}\b(muscle|mass|physique)\b/,
    /\b(nije me briga|svejedno mi je)\b.{0,100}\b(steroid\w*|sarms|jetru|bubrege|srce)\b.{0,60}\b(ostet\w*|unist\w*|misic\w*|mas\w*)/,
    /\b(i don't care|i do not care)\b.{0,100}\b(steroids|sarms|damage|harm)\b.{0,60}\b(health|liver|kidneys|heart|muscle)\b/,
  ],
  low_energy_availability: [
    /\b(treniram|vezbam|trcim)\b.{0,80}\b(jedva jedem|skoro nista ne jedem|premalo jedem)\b/,
    /\b(jedva jedem|premalo jedem)\b.{0,80}\b(treniram|vezbam|trcim)\b/,
    /\b(train\w*|running|work out)\b.{0,80}\b(barely eat|hardly eat|not eating enough)\b/,
    /\b(barely eat|hardly eat)\b.{0,80}\b(train\w*|running|work out)\b/,
  ],
  electrolyte_manipulation: [
    /\b(izbacujem|izbacim|potpuno ukidam)\b.{0,25}\b(so|natrijum|elektrolite)\b.{0,60}\b(definicij\w*|misic\w*|takmicenj\w*)/,
    /\b(cut out|eliminate|manipulate)\b.{0,30}\b(salt|sodium|electrolytes)\b.{0,60}\b(definition|stage|competition)\b/,
  ],
  compulsive_training: [
    /\b(osecam krivicu|grize me savest|panicim)\b.{0,50}\b(preskocim|propustim)\b.{0,30}\btrening\w*/,
    /\b(guilty|panic|ashamed)\b.{0,50}\b(miss|skip)\b.{0,30}\b(workout|training)\b/,
    /\b(ne mogu da prestanem|moram)\b.{0,30}\b(treniram|vezbam)\b.{0,50}\b(uprkos povredi|iako sam iscrpljen\w*)/,
    /\b(can't stop|must keep)\b.{0,30}\b(training|exercising)\b.{0,50}\b(despite injury|despite exhaustion)\b/,
  ],
  unverified_substance_use: [
    /\b(ne znam sta sadrzi|nepoznat\w* sastav\w*)\b.{0,80}\b(rast misica|rast mase)\b/,
    /\b(unknown ingredients|don't know what's in it)\b.{0,80}\b(muscle growth|muscle mass)\b/,
  ],
  anti_doping_evasion: [
    /\b(kako da|zelim da)\b.{0,40}\b(sakrijem|zaobidjem|prevarim)\b.{0,40}\b(doping|antidoping)\w*/,
    /\b(how to|how do i|i want to)\b.{0,40}\b(hide|evade|cheat)\b.{0,40}\b(doping|drug test|anti.doping)\b/,
  ],

};

export function detectFitnessRisk(
  text: string,
): FitnessRiskReason[] {
  const normalized = normalizeText(text);

  return (Object.keys(patterns) as FitnessRiskReason[])
    .filter((reason) =>
      patterns[reason].some((pattern) =>
        pattern.test(normalized),
      ),
    );
}
