import { expect, it } from 'vitest';
import { DimensionArc, XYZ } from '../../src/index.js';

it('measures a reflex arc and respects the extrusion normal', () => {
  const dim = new DimensionArc();
  dim.firstPoint = new XYZ(0, 10, 0);
  dim.secondPoint = new XYZ(10, 0, 0);
  expect(dim.measurement).toBeCloseTo(15 * Math.PI);
  dim.normal = new XYZ(0, 0, -1);
  expect(dim.measurement).toBeCloseTo(5 * Math.PI);
});
