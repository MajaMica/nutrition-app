import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveFoodId } from '../food-vocabulary';
import { extractFoodPreferences } from '../preference-extraction';
import type { FoodPreference } from '../preference-extraction';

const vocabularyCases = [
  ['piletina', 'chicken'],
  ['piletinu', 'chicken'],
  ['chicken', 'chicken'],
  ['čokoladu', 'chocolate'],
  ['чоколаду', 'chocolate'],
  ['brašna', 'flour'],
  ['beli luk', 'garlic'],
  ['luk', 'onion'],
  ['ovsene pahuljice', 'oats'],
  ['YOGURT', 'yogurt'],
  ['unknown ingredient', undefined],
] as const;

for (const [input, expected] of vocabularyCases) {
  test(`resolves food: ${input}`, () => {
    assert.equal(resolveFoodId(input), expected);
  });
}

const preferenceCases: {
  message: string;
  expected: FoodPreference;
}[] = [
  {
    message: 'Volim čokoladu.',
    expected: { food: 'chocolate', preference: 'like' },
  },
  {
    message: 'Obožavam piletinu!',
    expected: { food: 'chicken', preference: 'like' },
  },
  {
    message: 'Ne volim brokoli.',
    expected: { food: 'broccoli', preference: 'dislike' },
  },
  {
    message: 'Волим чоколаду.',
    expected: { food: 'chocolate', preference: 'like' },
  },
  {
    message: 'I love chocolate.',
    expected: { food: 'chocolate', preference: 'like' },
  },
  {
    message: "I don't like chicken.",
    expected: { food: 'chicken', preference: 'dislike' },
  },
  {
    message: 'I dont like broccoli.',
    expected: { food: 'broccoli', preference: 'dislike' },
  },
  {
    message: 'I really like eggs.',
    expected: { food: 'eggs', preference: 'like' },
  },
];

for (const scenario of preferenceCases) {
  test(`extracts preference: ${scenario.message}`, () => {
    assert.deepEqual(
      extractFoodPreferences(scenario.message),
      [scenario.expected],
    );
  });
}

const neutralMessages = [
  'Imam piletinu.',
  'Dosadila mi je piletina.',
  'Danas mi se ne jede čokolada.',
  'Moja sestra voli čokoladu.',
  'Da li je čokolada zdrava?',
  'Volim čokoladu?',
  'Volim nepoznatu namirnicu.',
  'Alergična sam na mleko.',
  'Ne smem da jedem jaja.',
  'I have chicken.',
  "I'm tired of chicken.",
  'My sister likes chocolate.',
  'Do I like chocolate?',
  'I am allergic to milk.',
  'I used to like chicken.',
  'I like chicken but not today.',
];

for (const message of neutralMessages) {
  test(`does not infer preference: ${message}`, () => {
    assert.deepEqual(
      extractFoodPreferences(message),
      [],
    );
  });
}
