import { expect, it } from 'vitest';
import { Color } from '../src/Color.js';

it.each([
  [19, 103, 52, 119],
  [39, 118, 187, 145],
  [0, 0, 0, 250], // index zero means ByBlock
  [255, 0, 0, 1],
])('finds the nearest palette entry for (%i, %i, %i)', (r, g, b, index) => {
  expect(Color.approxIndex(r, g, b)).toBe(index);
});
