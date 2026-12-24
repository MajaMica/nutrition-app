import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  parseLimit,
  parseOffset,
} from '../lib/pagination';

test('uses the default limit for missing or invalid values', () => {
  for (const value of [undefined, null, '', 'abc', '0', '-5']) {
    assert.equal(parseLimit(value), DEFAULT_PAGE_SIZE);
  }
});

test('parses limits up to the maximum', () => {
  assert.equal(parseLimit('1'), 1);
  assert.equal(parseLimit('75'), 75);
  assert.equal(parseLimit(String(MAX_PAGE_SIZE)), MAX_PAGE_SIZE);
  assert.equal(parseLimit(String(MAX_PAGE_SIZE + 50)), MAX_PAGE_SIZE);
});

test('uses zero offset for missing or invalid values', () => {
  for (const value of [undefined, null, '', 'abc', '-1']) {
    assert.equal(parseOffset(value), 0);
  }
});

test('parses valid offsets', () => {
  assert.equal(parseOffset('0'), 0);
  assert.equal(parseOffset('25'), 25);
});
