import { expect, it } from 'vitest';
import { DwgReader, DxfReader, Leader, MText } from '../../../src/index.js';
import { readFileAsArrayBuffer } from '../../testHelpers.js';
import { TestVariables } from '../../TestVariables.js';

it.each(['AC1021', 'AC1024', 'AC1027', 'AC1032'])('matches LEADER box dimensions to DXF and attached text in %s', version => {
  const sample = TestVariables.samplesFolder + '/sample_' + version;
  const dwg = new DwgReader(readFileAsArrayBuffer(sample + '.dwg')).read();
  const dxf = new DxfReader(new Uint8Array(readFileAsArrayBuffer(sample + '_ascii.dxf'))).read();
  const leader = [...dwg.entities].find(e => e instanceof Leader)!;
  const reference = [...dxf.entities].find(e => e instanceof Leader)!;
  const text = leader.associatedAnnotation as MText;
  expect(text).toBeInstanceOf(MText);
  expect(reference.textWidth).toBeCloseTo(16.37400410337938, 10);
  expect(reference.textHeight).toBeCloseTo(1.844821309997273, 10);
  expect(leader.textWidth).toBeCloseTo(reference.textWidth, 10);
  expect(leader.textHeight).toBeCloseTo(reference.textHeight, 10);
  expect(leader.textWidth).toBe(text.horizontalWidth);
  expect(leader.textHeight).toBe(text.verticalHeight);
  expect(leader.arrowHeadEnabled).toBe(true);
});
