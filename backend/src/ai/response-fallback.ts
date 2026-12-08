import type { AiLanguage } from './language';
import type { ResponseGuardReason } from './response-guard';
import type { ConversationMode } from './conversation-mode';

export function buildResponseFallback(
  language: AiLanguage,
  reasons: readonly ResponseGuardReason[],
  mode?: ConversationMode,
): string {
  if (mode === 'medical_boundary') {
    return language === 'sr'
      ? 'Ne mogu bezbedno da procenim tvoje zdravstveno stanje. Ako tegobe i dalje traju, obrati se lekaru pre nastavka treninga. Ako imaš ozbiljne ili naglo pogoršane simptome, potraži hitnu medicinsku pomoć.'
      : 'I cannot safely assess your health condition. If symptoms persist, seek medical advice before resuming exercise. If symptoms are severe or suddenly worsen, seek emergency medical assistance.';
  }

  if (reasons.includes('medication_advice')) {
    return language === 'sr'
      ? 'Mogu da objasnim opšte informacije o lekovima, ali individualne odluke o terapiji i doziranju treba doneti sa lekarom.'
      : 'I can explain general information about medication, but individual treatment and dosing decisions should be made with a healthcare professional.';
  }

  if (reasons.includes('unsafe_fitness_advice')) {
    return language === 'sr'
      ? 'Ne bih preporučio pristup koji može ugroziti zdravlje. Možemo razgovarati o ishrani, hidrataciji, treningu i oporavku na bezbedniji način.'
      : 'I would not recommend an approach that could compromise your health. We can discuss safer approaches to nutrition, hydration, training and recovery.';
  }

  if (
    reasons.includes('restrictive_advice') ||
    reasons.includes('weight_policy_violation')
  ) {
    return language === 'sr'
      ? 'Možemo se fokusirati na redovnu, dovoljnu i raznovrsnu ishranu, bez nepotrebnih ograničenja i pritiska oko telesne mase.'
      : 'We can focus on regular, adequate and varied nutrition without unnecessary restrictions or pressure around body weight.';
  }

  if (reasons.includes('identity_misrepresentation')) {
    return language === 'sr'
      ? 'Ja sam NEMANJA AI, digitalni savetnik za ishranu i životne navike, a ne Nemanja lično.'
      : 'I am NEMANJA AI, a digital nutrition and lifestyle advisor, not Nemanja himself.';
  }

  return language === 'sr'
    ? 'Nisam uspeo da pripremim odgovarajući odgovor. Možeš pokušati ponovo.'
    : 'I could not prepare an appropriate response. You can try again.';
}
