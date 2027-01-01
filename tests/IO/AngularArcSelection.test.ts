import { expect, it } from 'vitest';
import { DimensionAngular3Pt, XYZ } from '../../src/index.js';

it.each([false, true])('uses the arc point with reversed legs = %s', reverse => {
  const dim = new DimensionAngular3Pt();
  dim.normal = new XYZ(0, -1, 0);
  dim.firstPoint = reverse ? XYZ.axisZ : XYZ.axisX;
  dim.secondPoint = reverse ? XYZ.axisX : XYZ.axisZ;
  dim.definitionPoint = new XYZ(5, 0, 5);
  expect(dim.measurement).toBeCloseTo(Math.PI / 2);
  dim.definitionPoint = new XYZ(-5, 0, -5);
  expect(dim.measurement).toBeCloseTo(3 * Math.PI / 2);
});
