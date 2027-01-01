import { expect, it } from 'vitest';
import { HatchBoundaryPathSpline, Spline, XYZ } from '../../src/index.js';

it('uses hatch control point Z as a weight only for rational edges', () => {
  const edge = new HatchBoundaryPathSpline();
  edge.degree = 2;
  edge.knots = [0, 0, 0, 1, 1, 1];
  edge.controlPoints = [new XYZ(1, 0, 1), new XYZ(1, 1, Math.SQRT1_2), new XYZ(0, 1, 1)];
  const midpoint = () => (edge.toEntity() as Spline).pointOnSpline(0.5);
  expect(midpoint().x).toBeCloseTo(0.75);
  edge.isRational = true;
  expect(midpoint().x).toBeCloseTo(Math.SQRT1_2);
  expect(midpoint().z).toBe(0);
});
