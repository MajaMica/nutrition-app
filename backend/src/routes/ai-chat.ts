import { Router, Response } from 'express';
import type { AuthRequest } from '../middleware/auth';
import { streamChat } from '../lib/llm';
import type { LlmMessage } from '../lib/llm';
import { buildSystemPrompt } from '../ai/prompt';
import { validateChatRequest } from '../ai/validation';
import { acquireChatSlot, releaseChatSlot } from '../ai/rate-limit';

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

router.post('/chat', async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const validation = validateChatRequest(req.body);

  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const { message, lang, history } = validation.data;

  if (!acquireChatSlot(userId)) {
    return res.status(429).json({ error: 'Chat temporarily unavailable' });
  }

  const controller = new AbortController();
  let disconnected = false;

  const onClose = () => {
    disconnected = true;
    controller.abort();
  };

  res.once('close', onClose);

  const timeout = setTimeout(() => {
    controller.abort();
  }, 90_000);

  const send = (payload: unknown) => {
    if (!disconnected && !res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\\n\\n`);
    }
  };

  try {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    if (isBlocked(message)) {
      send({
        delta:
          lang === 'en'
            ? 'I can help with general nutrition education, but medical assessments and individualized medical advice require a qualified healthcare professional. If you are experiencing severe or sudden symptoms, seek urgent medical assistance.'
            : 'Mogu da ti pomognem da razumeš opšte principe ishrane, ali za medicinsku procenu i individualne medicinske savete potrebno je da se obratiš odgovarajućem zdravstvenom stručnjaku. Ako imaš ozbiljne ili iznenadne simptome, potraži hitnu medicinsku pomoć.',
      });

      send({ done: true });
      return;
    }

    const messages: LlmMessage[] = [
      { role: 'system', content: buildSystemPrompt(lang) },
      ...history,
      { role: 'user', content: message },
    ];

    let hasContent = false;

    for await (const chunk of streamChat({
      messages,
      temperature: 0.4,
      signal: controller.signal,
    })) {
      if (disconnected || controller.signal.aborted) {
        break;
      }

      if (chunk.trim()) {
        hasContent = true;
      }

      send({ delta: chunk });
    }

    if (!disconnected) {
      if (controller.signal.aborted || !hasContent) {
        send({ error: 'AI_RESPONSE_INCOMPLETE' });
      } else {
        send({ sources: [] });
      }

      send({ done: true });
    }
  } catch {
    if (!disconnected) {
      if (res.headersSent) {
        send({ error: 'AI_RESPONSE_FAILED' });
        send({ done: true });
      } else {
        res.status(500).json({ error: 'AI_RESPONSE_FAILED' });
      }
    }
  } finally {
    clearTimeout(timeout);
    res.removeListener('close', onClose);
    releaseChatSlot(userId);

    if (!res.writableEnded && !res.destroyed) {
      res.end();
    }
  }
});

router.get('/config', (_req, res) => {
  res.json({ lang: 'sr|en', streaming: true });
});

export default router;
