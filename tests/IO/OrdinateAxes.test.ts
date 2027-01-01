import { expect, it } from 'vitest';
import { DimensionOrdinate, XYZ } from '../../src/index.js';

it.each([0, Math.PI / 4, Math.PI / 2])('measures a rotated UCS on a plane tilted by %s', tilt => {
  const dim = new DimensionOrdinate();
  const angle = Math.PI / 6;
  const x = 3 * Math.cos(angle) - 7 * Math.sin(angle);
  const y = 3 * Math.sin(angle) + 7 * Math.cos(angle);
  dim.horizontalDirection = -angle;
  dim.normal = new XYZ(0, -Math.sin(tilt), Math.cos(tilt));
  dim.definitionPoint = new XYZ(10, 20, 30);
  dim.featureLocation = new XYZ(10 + x, 20 + y * Math.cos(tilt), 30 + y * Math.sin(tilt));
  dim.isOrdinateTypeX = true;
  expect(dim.measurement).toBeCloseTo(3, 10);
  dim.isOrdinateTypeX = false;
  expect(dim.measurement).toBeCloseTo(7, 10);
});
