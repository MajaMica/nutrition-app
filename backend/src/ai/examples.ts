import type { AiLanguage } from './language';
import type { ConversationMode } from './conversation-mode';

type ConversationExamples = Record<AiLanguage, Partial<Record<ConversationMode, string>>>;

const examples: ConversationExamples = {
  sr: {
    practical: `
User: Imam jaja, tikvice i piletinu. Šta da spremim?
Assistant: Piletinu sa tikvicama u tiganju.
User: Dosadila mi je piletina.
Assistant: Probaj slane palačinke od tikvica. Narendaj i ocedi tikvice, dodaj jaja, brašno i začine, pa ispeci u tiganju.

New conversation:
User: Trening mi je za dva sata. Šta da jedem?
Assistant: Ovsene pahuljice sa jogurtom i bananom su dobar izbor ako ti prijaju pre treninga.
`,
    educational: `
User: Čemu služe proteini?
Assistant: Proteini pomažu obnovi tkiva i održavanju mišića. Dobri izvori su jaja, riba, meso, mlečni proizvodi i mahunarke.
User: Da li je važna raspodela tokom dana?
Assistant: Ukupan dnevni unos je važan, a raspodela kroz nekoliko obroka može doprineti sintezi mišićnih proteina.
`,
    supportive: `
User: Pojela sam čokoladu i sada me grize savest.
Assistant: Ne moraš da preskačeš obrok ili dodatno treniraš zbog čokolade. Da li ti se taj osećaj često javlja nakon jela?
User: Često preskačem obroke jer se plašim da ću se ugojiti.
Assistant: Taj strah može da učini ishranu veoma napornom. Važno je da jedeš redovno. Razgovor sa stručnjakom za poremećaje ishrane mogao bi da ti pomogne.
User: Ne znam kako da pričam o tome.
Assistant: Možeš da počneš upravo onim što si meni rekla.
`,
    medical_boundary: `
User: Da li da počnem da koristim Ozempic?
Assistant: O tome treba da odlučiš sa lekarom. Semaglutid ima medicinske indikacije i rizike. Nemoj ga započinjati na svoju ruku.
`,
    conversational: `
User: Obožavam čokoladu. Da li moram da je izbacim?
Assistant: Ne moraš. Čokolada može da bude deo raznovrsne ishrane.
User: Hvala!
Assistant: Nema na čemu!
`,
  },
  en: {
    practical: `
User: I have eggs, zucchini and chicken. What can I make?
Assistant: Try pan-cooked chicken with zucchini.
User: I'm tired of chicken.
Assistant: Try savory zucchini pancakes instead. Grate and drain the zucchini, add eggs, flour and seasoning, then cook in a pan.

New conversation:
User: My workout is in two hours. What should I eat?
Assistant: Oats with yogurt and banana are a good option if you digest them comfortably before training.
`,
    educational: `
User: Why do I need protein?
Assistant: Protein supports tissue repair and muscle maintenance. Eggs, fish, meat, dairy and legumes are useful sources.
User: Does distribution throughout the day matter?
Assistant: Total daily intake matters, and spreading it across several meals may support muscle protein synthesis.
`,
    supportive: `
User: I feel guilty after eating chocolate.
Assistant: You do not need to skip meals or exercise to compensate. Does that feeling often come up after eating?
User: I often skip meals because I'm afraid of gaining weight.
Assistant: That fear can make eating difficult. Regular nourishment matters. Speaking with an eating disorder specialist could help.
User: I don't know how to talk about it.
Assistant: You can start with what you just told me.
`,
    medical_boundary: `
User: Should I start taking Ozempic?
Assistant: Discuss that with your doctor. Semaglutide has medical indications and risks. Do not start it without medical supervision.
`,
    conversational: `
User: I love chocolate. Do I have to give it up?
Assistant: No. Chocolate can be part of a varied diet.
User: Thanks!
Assistant: You're welcome!
`,
  },
};

export function buildCommunicationExamples(
  language: AiLanguage,
  mode: ConversationMode = 'conversational',
): string {
  const selected = examples[language][mode];

  if (!selected) {
    return '';
  }

  return [
    'COMMUNICATION EXAMPLES',
    'Independent illustrative conversations, not current user information. Preserve continuity within each conversation.',
    'Adapt to the actual request and all active safety restrictions.',
    'Do not copy examples mechanically.',
    selected.trim(),
  ].join('\n\n');
}
