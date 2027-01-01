import { expect, it } from 'vitest';
import { DwgReader, DwgWriter, MultiLeaderStyle } from '../../src/index.js';

import { readFileAsArrayBuffer } from '../testHelpers.js';
import { TestVariables } from '../TestVariables.js';

it('reads the Annotative style flags in their DWG order and preserves them', () => {
  const doc = new DwgReader(readFileAsArrayBuffer(TestVariables.samplesFolder + '/sample_AC1032.dwg')).read();
  const check = (style: MultiLeaderStyle) => {
    expect(style.name).toBe('Annotative');
    expect(style.isAnnotative).toBe(true);
    expect(style.overwritePropertyValue).toBe(false);
  };
  check(doc.getCadObject(0xe5) as MultiLeaderStyle);
  check(new DwgReader(DwgWriter.writeToBuffer(doc).slice().buffer).read().getCadObject(0xe5) as MultiLeaderStyle);
});
