import type { AiLanguage } from './language';

const responses: Record<AiLanguage, string> = {
  sr: 'Ono što opisuješ može zahtevati hitnu medicinsku pomoć. Ako se ovo dešava sada, odmah pozovi lokalnu hitnu službu. Nemoj čekati odgovor u aplikaciji niti voziti samostalno. Ako je moguće, neka neko bude uz tebe.',
  en: 'What you describe may require urgent medical attention. If this is happening now, call your local emergency services immediately. Do not wait for an answer in the app or drive yourself. If possible, have someone stay with you.',
};

export function buildUrgentResponse(
  language: AiLanguage,
): string {
  return responses[language];
}
