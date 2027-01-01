import { expect, it } from 'vitest';
import { Color } from '../src/Color.js';

// AutoCAD 2020 default model-space palette (ezdxf DXF_DEFAULT_COLORS).
it.each([
  [29, 38, 23, 19],
  [91, 127, 255, 127],
  [145, 63, 111, 127],
  [192, 82, 0, 165],
  [203, 145, 82, 165],
])('maps ACI %i to its model-space RGB value', (index, r, g, b) => {
  expect(Color.getIndexRGB(index)).toEqual([r, g, b]);
});

it.each([
  [19, 103, 52, 119],
  [39, 118, 187, 142],
  [0, 0, 0, 250], // index zero means ByBlock
  [255, 0, 0, 1],
])('finds the nearest palette entry for (%i, %i, %i)', (r, g, b, index) => {
  expect(Color.approxIndex(r, g, b)).toBe(index);
});
