import { expect, it } from 'vitest';
import { DimensionArc, DimensionAngular3Pt, DimensionStyle, XYZ } from '../../src/index.js';

it('scales and formats arc length as a distance while keeping an angle in degrees', () => {
  const style = new DimensionStyle('Arc length');
  style.linearScaleFactor = 2;
  style.decimalPlaces = 2;
  style.angularDecimalPlaces = 0;
  const arc = new DimensionArc();
  const angle = new DimensionAngular3Pt();
  for (const dim of [arc, angle]) {
    dim.firstPoint = new XYZ(10, 0, 0);
    dim.secondPoint = new XYZ(0, 10, 0);
  }
  expect(arc.getMeasurementText(style)).toBe('31.42');
  style.decimalSeparator = ',';
  expect(arc.getMeasurementText(style)).toBe('31,42');
  expect(angle.getMeasurementText(style)).toBe('90°');
});
