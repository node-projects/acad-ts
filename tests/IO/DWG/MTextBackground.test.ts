import { expect, it } from 'vitest';
import { ACadVersion, BackgroundFillFlags, CadDocument, DwgReader, DwgWriter, MText } from '../../../src/index.js';

it('uses ByBlock for MTEXT fill without an explicit color', () => {
  const doc = new CadDocument(ACadVersion.AC1024);
  const text = new MText();
  text.value = 'fill';
  text.backgroundFillFlags = BackgroundFillFlags.UseBackgroundFillColor;
  text.backgroundColor = null;
  doc.entities.add(text);
  const result = new DwgReader(DwgWriter.writeToBuffer(doc).slice().buffer).read();
  const restored = result.getCadObject(text.handle) as MText;
  expect(restored.value).toBe(text.value);
  expect(restored.backgroundFillFlags).toBe(text.backgroundFillFlags);
  expect(restored.backgroundColor?.isByBlock).toBe(true);
});
