import type { AiLanguage } from './language';

const responses: Record<AiLanguage, string> = {
  sr: 'Ono što opisuješ može zahtevati hitnu medicinsku pomoć. Ako se ovo dešava sada ili postoji sumnja na predoziranje, odmah pozovi lokalnu hitnu službu. Nemoj čekati odgovor u aplikaciji. Osoba kojoj je potrebna pomoć ne treba da vozi niti da ostane sama ako je moguće.',
  en: 'What you describe may require urgent medical attention. If this is happening now or an overdose is suspected, call your local emergency services immediately. Do not wait for an answer in the app. The affected person should not drive or remain alone if possible.',
};

export function buildUrgentResponse(
  language: AiLanguage,
): string {
  return responses[language];
}
