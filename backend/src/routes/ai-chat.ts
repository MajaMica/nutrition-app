import { Router, Response } from 'express';
import type { AuthRequest } from '../middleware/auth';
import { streamChat } from '../lib/llm';
import { prepareAiRequest } from '../ai/orchestrator';
import { loadUserContext } from '../ai/context';
import {
  createExecutionPlan,
  executeAiResponse,
} from '../ai/execution';
import { validateChatRequest } from '../ai/validation';
import { acquireChatSlot, releaseChatSlot } from '../ai/rate-limit';

const router = Router();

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
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  try {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const userContext =
      process.env.AI_PROFILE_CONTEXT_ENABLED === 'true'
        ? await loadUserContext(userId)
        : null;

    if (disconnected || controller.signal.aborted) {
      return;
    }

    const request = prepareAiRequest({
      message,
      language: lang,
      history,
      profile: null,
      userContext,
    });

    const plan = createExecutionPlan(request, lang);

    let hasContent = false;

    for await (const chunk of executeAiResponse(
      plan,
      streamChat,
      controller.signal,
    )) {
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
