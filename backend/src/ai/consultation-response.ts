import type { AiLanguage } from './language';
import { verifiedContact } from './contact';

export function buildConsultationResponse(
  language: AiLanguage,
): string {
  if (language === 'en') {
    return `For individual consultations, you can contact Nemanja directly on WhatsApp to discuss your goals and arrange an appointment.\n\n${verifiedContact.whatsappUrl}`;
  }

  return `Za individualne konsultacije možeš direktno da kontaktiraš Nemanju putem WhatsApp-a, razgovaraš o svojim ciljevima i dogovoriš termin.\n\n${verifiedContact.whatsappUrl}`;
}
