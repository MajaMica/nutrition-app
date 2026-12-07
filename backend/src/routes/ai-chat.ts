import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { streamChat, LlmMessage } from '../lib/llm';

const router = Router();

const BLOCKED = [
  'alergij',
  'anafilaks',
  'trudn',
  'dijabet',
  'inzulin',
  'lekovi',
  'lekove',
  'doziranj',
  'simptom',
  'dijagnoz',
  'povracanj',
  'poremecaj ishrane',
  'anoreksij',
  'bulimij',
  'deca',
  'dete',
  'beba',
  'dojenj',
  'hemoterapij',
  'operacij',
  'allerg',
  'anaphyla',
  'pregnan',
  'diabet',
  'insulin',
  'medication',
  'dosage',
  'symptom',
  'diagnos',
  'anorex',
  'bulimi',
  'eating disorder',
  'infant',
  'breastfeed',
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function isBlocked(text: string): boolean {
  const value = normalize(text);
  return BLOCKED.some((pattern) => value.includes(pattern));
}

function buildSystemPrompt(lang: string, profile: Record<string, unknown> | null): string {
  const languageRule =
    lang === 'en'
      ? 'Answer in English. Use simple, direct language.'
      : 'Odgovaraj na srpskom jeziku, latiničnim pismom. Nikad ćirilicom.';

  const profileBlock = profile
    ? `KLIJENT: ime ${profile.name ?? '-'}, cilj ${profile.goal ?? '-'}, visina ${profile.height ?? '-'}, težina ${profile.weight ?? '-'}, alergije ${JSON.stringify(profile.allergies ?? [])}, ne voli ${JSON.stringify(profile.dislikedFoods ?? [])}`
    : 'KLIJENT: podaci nisu dostupni.';

  return [
    'Ti si asistent u aplikaciji Nemanje Ljubisavljevića, fitnes trenera i šefa kuhinje.',
    languageRule,
    'Odgovaraj kratko, najviše 5 rečenica. Bez uvoda i bez ponavljanja pitanja.',
    profileBlock,
    '',
    'PRAVILA:',
    '1. Brojeve kalorija, makroa i gramaža navodi samo ako su dati u kontekstu. Ako ih nema, reci da nemaš podatak.',
    '2. O alergijama i sastojcima ne zaključuj sam. Reci da provere treba uraditi kroz aplikaciju ili sa trenerom.',
    '3. Nikad ne izmišljaj da klijent voli ili ne voli nešto što nije u profilu.',
    '4. Ako pitanje traži medicinsku procenu, dijagnozu, lek ili dozu, preusmeri na Nemanju bez pokušaja odgovora.',
    '5. Ne protivreči planu iz aplikacije. Ako klijent pita zašto, objasni logiku, ne dovodи plan u pitanje.',
    '6. Opšte znanje koristi za objašnjenja, ne za tvrdnje o konkretnom klijentu.',
    '7. Ako ne znaš, reci "to je najbolje da pitaš Nemanju". Ne nagađaj.',
  ].join('\n');
}

router.post('/chat', async (req: AuthRequest, res: Response) => {
  const body = req.body as {
    message?: string;
    lang?: string;
    history?: LlmMessage[];
  };

  const message = (body.message ?? '').trim();
  const lang = body.lang === 'en' ? 'en' : 'sr';

  if (!message) {
    return res.status(400).json({ error: 'message is required' });
  }

  if (message.length > 1000) {
    return res.status(400).json({ error: 'message too long' });
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const send = (payload: unknown) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  if (isBlocked(message)) {
    send({
      delta:
        lang === 'en'
          ? 'That is a question for Nemanja directly. I cannot advise on medical topics.'
          : 'To je pitanje za Nemanju direktno. Ne mogu da dajem savete o medicinskim temama.',
    });
    send({ escalated: true });
    send({ done: true });
    return res.end();
  }

  const profile = (req.user as Record<string, unknown>) ?? null;
  const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

  const messages: LlmMessage[] = [
    { role: 'system', content: buildSystemPrompt(lang, profile) },
    ...history.filter((m) => m.role === 'user' || m.role === 'assistant'),
    { role: 'user', content: message },
  ];

  const controller = new AbortController();
  let aborted = false;

  res.on('close', () => {
    aborted = true;
    controller.abort();
  });

  try {
    for await (const chunk of streamChat({ messages, signal: controller.signal })) {
      if (aborted) break;
      send({ delta: chunk });
    }
    if (!aborted) {
      send({ sources: [] });
      send({ done: true });
    }
  } catch (error) {
    if (!aborted) {
      send({ error: String(error).slice(0, 200) });
      send({ done: true });
    }
  } finally {
    res.end();
  }
});

router.get('/config', (_req, res) => {
  res.json({ lang: 'sr|en', streaming: true });
});

export default router;