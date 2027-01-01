import { expect, it } from 'vitest';
import { Spline, XYZ } from '../../src/index.js';

it('samples closed periodic splines inside the control point hull', () => {
  const spline = new Spline();
  spline.degree = 3;
  spline.controlPoints = [[1000,2000],[1010,2000],[1015,2009],[1010,2017],[1000,2017],[995,2009],[1000,2000]]
    .map(([x, y]) => new XYZ(x, y, 0));
  spline.knots = Array.from({ length: 11 }, (_, i) => i);
  spline.isClosed = spline.isPeriodic = true;
  expect(spline.pointOnSpline(0).x).toBeGreaterThanOrEqual(995);
  expect(spline.getBoundingBox().min.y).toBeGreaterThanOrEqual(1999.999999);
});
