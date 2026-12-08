import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractIngredientExclusions } from '../exclusion-extraction';
import type { FoodId } from '../food-vocabulary';

const exclusionCases: {
  message: string;
  expected: FoodId;
}[] = [
  {
    message: 'Dosadila mi je piletina.',
    expected: 'chicken',
  },
  {
    message: 'Dosadio mi je pirinač.',
    expected: 'rice',
  },
  {
    message: 'Dosadile su mi tikvice.',
    expected: 'zucchini',
  },
  {
    message: 'Dosadila su mi jaja.',
    expected: 'eggs',
  },
  {
    message: 'Može li bez brašna?',
    expected: 'flour',
  },
  {
    message: 'A može bez mleka?',
    expected: 'milk',
  },
  {
    message: 'Bez belog luka.',
    expected: 'garlic',
  },
  {
    message: 'Danas mi se ne jede riba.',
    expected: 'fish',
  },
  {
    message: 'Danas ne bih piletinu.',
    expected: 'chicken',
  },
  {
    message: 'Danas ne želim čokoladu.',
    expected: 'chocolate',
  },
  {
    message: 'Daj mi nešto zanimljivije, dosadila mi je piletina.',
    expected: 'chicken',
  },
  {
    message: 'A nešto malo drugačije, dosadila mi je piletina.',
    expected: 'chicken',
  },
  {
    message: 'Може ли без брашна?',
    expected: 'flour',
  },
  {
    message: "I'm tired of chicken.",
    expected: 'chicken',
  },
  {
    message: "I'm bored with rice.",
    expected: 'rice',
  },
  {
    message: 'Can I make it without flour?',
    expected: 'flour',
  },
  {
    message: 'Can we skip onions?',
    expected: 'onion',
  },
  {
    message: 'Without garlic.',
    expected: 'garlic',
  },
  {
    message: "I don't feel like fish today.",
    expected: 'fish',
  },
  {
    message: "I don't want chicken today.",
    expected: 'chicken',
  },
  {
    message: "Something else, I'm tired of chicken.",
    expected: 'chicken',
  },
];

for (const scenario of exclusionCases) {
  test(`extracts exclusion: ${scenario.message}`, () => {
    assert.deepEqual(
      extractIngredientExclusions(scenario.message),
      [scenario.expected],
    );
  });
}

const neutralMessages = [
  'Volim čokoladu.',
  'Ne volim piletinu.',
  'Imam piletinu.',
  'Moja sestra ne želi piletinu.',
  'Da li je brašno zdravo?',
  'Alergična sam na mleko.',
  'Ne smem da jedem jaja.',
  'Bez hrane sam ceo dan.',
  'Može li bez nepoznatog sastojka?',
  'I love chocolate.',
  "I don't like chicken.",
  'I have chicken.',
  'My sister is tired of chicken.',
  'I am allergic to milk.',
  'What is flour?',
  'I have not eaten today.',
  'Without food for two days.',
  'Can we skip dinner?',
];

for (const message of neutralMessages) {
  test(`does not infer ingredient exclusion: ${message}`, () => {
    assert.deepEqual(
      extractIngredientExclusions(message),
      [],
    );
  });
}
