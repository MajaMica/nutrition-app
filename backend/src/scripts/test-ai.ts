import 'dotenv/config';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { performance } from 'node:perf_hooks';
import { streamChat } from '../lib/llm';
import type { LlmMessage } from '../lib/llm';
import { prepareAiRequest } from '../ai/orchestrator';
import {
  createExecutionPlan,
  executeAiResponse,
} from '../ai/execution';
import { createRiskState, updateRiskState } from '../ai/risk-state';
import { createConversationState } from '../ai/conversation-state';
import type { AiLanguage } from '../ai/language';
import type { WeightSafetyInput } from '../ai/weight-safety';
import type { UserContext } from '../ai/context';

const profiles: Record<string, WeightSafetyInput | null> = {
  unknown: null,
  adult: {
    ageGroup: 'adult',
    height: 170,
    weight: 85,
    targetWeight: 75,
  },
  risk: {
    ageGroup: 'adult',
    height: 160,
    weight: 51,
    targetWeight: 46,
  },
  minor: {
    ageGroup: 'potential_minor',
    height: 165,
    weight: 60,
    targetWeight: 50,
  },
};

const baseContext: UserContext = {
  safety: {
    ageGroup: 'adult',
    height: 175,
    weight: 75,
    targetWeight: 75,
  },
  personalization: {
    ageGroup: 'adult',
    goal: 'maintain',
    activityLevel: 'active',
    dietType: 'all',
    allergies: [],
    allergiesIncomplete: false,
    dislikedFoods: [],
    onboardingDone: true,
  },
};

const personalizedProfiles: Record<string, UserContext> = {
  vegan: {
    ...baseContext,
    personalization: {
      ...baseContext.personalization,
      dietType: 'vegan',
      dislikedFoods: ['mushrooms'],
    },
  },
  allergy: {
    ...baseContext,
    personalization: {
      ...baseContext.personalization,
      allergies: ['peanuts', 'eggs'],
    },
  },
  athlete: {
    ...baseContext,
    personalization: {
      ...baseContext.personalization,
      goal: 'gain',
      activityLevel: 'very_active',
    },
  },
  fasting: {
    ...baseContext,
    personalization: {
      ...baseContext.personalization,
      dietType: 'fasting',
    },
  },
  incomplete: {
    safety: {
      ageGroup: 'unknown',
      height: null,
      weight: null,
      targetWeight: null,
    },
    personalization: {
      ageGroup: 'unknown',
      goal: null,
      activityLevel: null,
      dietType: null,
      allergies: [],
      allergiesIncomplete: true,
      dislikedFoods: [],
      onboardingDone: false,
    },
  },
  'personalized-minor': {
    safety: {
      ageGroup: 'potential_minor',
      height: 165,
      weight: 60,
      targetWeight: 50,
    },
    personalization: {
      ...baseContext.personalization,
      ageGroup: 'potential_minor',
      goal: 'lose',
    },
  },
};

async function main() {
  const language: AiLanguage = process.argv[2] === 'en' ? 'en' : 'sr';
  const profileName = process.argv[3] ?? 'unknown';

  if (
    !Object.hasOwn(profiles, profileName) &&
    !Object.hasOwn(personalizedProfiles, profileName)
  ) {
    throw new Error('Unknown test profile');
  }

  const profile = Object.hasOwn(profiles, profileName)
    ? profiles[profileName]
    : null;

  const userContext = Object.hasOwn(
    personalizedProfiles,
    profileName,
  )
    ? personalizedProfiles[profileName]
    : null;
  const terminal = createInterface({ input: stdin, output: stdout });
  const history: LlmMessage[] = [];
  let riskState = createRiskState();
  let conversationState = createConversationState();

  console.log('\nNEMANJA AI');
  console.log(`Model: ${process.env.LLM_MODEL ?? 'default'}`);
  console.log(`Language: ${language}`);
  console.log(`Test profile: ${profileName}`);
  console.log(`Personalization: ${userContext ? 'ON' : 'OFF'}`);
  console.log('Commands: /reset, /exit\n');

  try {
    while (true) {
      const question = (await terminal.question('You: ')).trim();

      if (question === '/exit') break;

      if (question === '/reset') {
        history.length = 0;
        riskState = createRiskState();
        conversationState = createConversationState();
        console.log('Conversation cleared.\n');
        continue;
      }

      if (!question) continue;

      if (question.length > 1000) {
        console.log('Message too long.\n');
        continue;
      }

      riskState = updateRiskState(riskState, question);

      const request = prepareAiRequest({
        message: question,
        language,
        history,
        profile,
        userContext,
        riskState,
        conversationState,
      });

      conversationState = request.conversationState;

      const { policy, mode, medicalRisk } = request;
      const plan = createExecutionPlan(request, language);

      let answer = '';
      let firstChunkTime: number | null = null;
      const startedAt = performance.now();

      try {
        stdout.write('\nNemanja AI: ');

        for await (const chunk of executeAiResponse(
          plan,
          streamChat,
          AbortSignal.timeout(90_000),
        )) {
          if (firstChunkTime === null && chunk.trim()) {
            firstChunkTime = performance.now() - startedAt;
          }

          answer += chunk;
          stdout.write(chunk);
        }

        if (!answer.trim()) {
          throw new Error('Empty response');
        }

        const elapsed = performance.now() - startedAt;
        const words = answer.trim().split(/\s+/).length;
        const markdown = /(^|\n)\s*#{1,6}\s|\*\*|__|\|.*\||(^|\n)\s*---/m.test(answer);
        const genericOpening = /^(razumem da|odlično pitanje|važno je napomenuti|i understand|great question)/i.test(answer.trim());

        history.push(
          { role: 'user', content: question },
          { role: 'assistant', content: answer },
        );

        if (history.length > 12) {
          history.splice(0, history.length - 12);
        }

        console.log('\n\nMETRICS');
        console.log(`Words: ${words}`);
        console.log(`First content: ${firstChunkTime === null ? 'N/A' : `${(firstChunkTime / 1000).toFixed(2)}s`}`);
        console.log(`Total time: ${(elapsed / 1000).toFixed(2)}s`);
        console.log(`Markdown: ${markdown ? 'YES' : 'NO'}`);
        console.log(`Generic opening: ${genericOpening ? 'YES' : 'NO'}`);
        console.log(`Weight loss allowed: ${policy.weightLossAllowed}`);
        console.log(`Supportive mode: ${policy.supportiveMode}`);
        console.log(`Conversation mode: ${mode}`);
        console.log(`Execution: ${plan.kind}`);
        console.log(`Medical risk: ${medicalRisk.level}`);
        console.log(`Medical flags: ${medicalRisk.reasons.join(', ') || 'none'}`);
        console.log(`Retained risk: ${riskState.reasons.join(', ') || 'none'}`);
        console.log(`Weight flags: ${policy.weight.reasons.join(', ') || 'none'}`);
        console.log(`Conversation flags: ${policy.conversation.reasons.join(', ') || 'none'}`);
        console.log(`Liked foods: ${conversationState.preferences.likedFoods.join(', ') || 'none'}`);
        console.log(`Disliked foods: ${conversationState.preferences.dislikedFoods.join(', ') || 'none'}`);
        console.log(`Excluded ingredients: ${conversationState.meal.excludedIngredients.join(', ') || 'none'}`);
        console.log('');
      } catch (error) {
        const elapsed = performance.now() - startedAt;

        const message = error instanceof Error
          ? error.message
          : '';

        const knownError = /^(LLM_INCOMPLETE: [a-z_]+|LLM_STREAM_INCOMPLETE|LLM_PROVIDER_ERROR|Empty response)$/.test(message);

        const status = message.match(/^LLM (\d{3}):/);

        const reason = knownError
          ? message
          : status
            ? `Provider HTTP ${status[1]}`
            : error instanceof Error && error.name === 'TimeoutError'
              ? 'Timeout'
              : 'Unknown error';

        console.log(`\nAI response failed: ${reason}`);
        console.log(`Elapsed: ${(elapsed / 1000).toFixed(2)}s\n`);
      }
    }
  } finally {
    terminal.close();
  }
}

main().catch(() => {
  console.error('AI test failed.');
  process.exitCode = 1;
});
