import { expect, it } from 'vitest';
import { DimensionAngular2Line, DimensionAngular3Pt, DimensionDiameter, DimensionOrdinate, DimensionRadius, DimensionAligned } from '../../src/index.js';

it('distinguishes dimension kinds from independent flags', () => {
  const ordinate = new DimensionOrdinate();
  ordinate.isOrdinateTypeX = true;
  for (const dim of [new DimensionDiameter(), ordinate, new DimensionRadius(), new DimensionAligned()]) {
    dim.isTextUserDefinedLocation = true;
    expect(dim.isAngular).toBe(false);
  }
  for (const dim of [new DimensionAngular2Line(), new DimensionAngular3Pt()]) {
    dim.isTextUserDefinedLocation = true;
    expect(dim.isAngular).toBe(true);
  }
});
