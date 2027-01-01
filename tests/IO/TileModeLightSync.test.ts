import { expect, it } from 'vitest';
import { ACadVersion, CadDocument, DwgReader, DwgWriter } from '../../src/index.js';

it.each([true, false])('persists TILEMODELIGHTSYNCH = %s in DWG', value => {
  const doc = new CadDocument(ACadVersion.AC1032);
  doc.header.tileModeLightSync = value;
  const result = new DwgReader(DwgWriter.writeToBuffer(doc).slice().buffer).read();
  expect(result.header.tileModeLightSync).toBe(value);
});
