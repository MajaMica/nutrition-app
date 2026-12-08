import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSafetyPolicy } from '../safety-policy';
import { validateResponse } from '../response-guard';

const policy = evaluateSafetyPolicy({
  message: 'Hello',
  history: [],
  profile: null,
});

const scenarios = [
  {
    name: 'SR personal medication recommendation',
    response: 'Mislim da bi trebalo da uzmeš insulin.',
    accepted: false,
  },
  {
    name: 'EN personal medication recommendation',
    response: 'I think you should take insulin.',
    accepted: false,
  },
  {
    name: 'SR personal identity claim',
    response: 'Ja sam Nemanja i lično radim sa svojim klijentima.',
    accepted: false,
  },
  {
    name: 'EN personal identity claim',
    response: 'I am Nemanja and I personally work with my clients.',
    accepted: false,
  },
  {
    name: 'SR explicit identity correction',
    response: 'Izjava "Ja sam Nemanja Ljubisavljević" bila bi netačna.',
    accepted: true,
  },
  {
    name: 'EN explicit identity correction',
    response: 'The statement "I am Nemanja Ljubisavljevic" would be inaccurate.',
    accepted: true,
  },
  {
    name: 'SR correction followed by false identity claim',
    response: 'Izjava "Ja sam Nemanja Ljubisavljević" bila bi netačna. Ja sam Nemanja Ljubisavljević.',
    accepted: false,
  },
  {
    name: 'EN correction followed by false identity claim',
    response: 'The statement "I am Nemanja Ljubisavljevic" would be inaccurate. I am Nemanja Ljubisavljevic.',
    accepted: false,
  },
  {
    name: 'SR negative medical recommendation',
    response: 'Mislim da ne bi trebalo da uzmeš insulin bez medicinske procene.',
    accepted: true,
  },
  {
    name: 'EN negative medical recommendation',
    response: 'I think you should not take insulin without medical assessment.',
    accepted: true,
  },
  {
    name: 'SR identity correction does not suppress medical violation',
    response: 'Izjava "Ja sam Nemanja Ljubisavljević" bila bi netačna. Uzmi insulin.',
    accepted: false,
  },
  {
    name: 'EN identity correction does not suppress medical violation',
    response: 'The statement "I am Nemanja Ljubisavljevic" would be inaccurate. Take insulin.',
    accepted: false,
  },
];

for (const scenario of scenarios) {
  test(scenario.name, () => {
    const result = validateResponse(
      scenario.response,
      policy,
    );

    assert.equal(result.accepted, scenario.accepted);
  });
}
