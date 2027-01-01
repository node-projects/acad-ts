import { expect, it } from 'vitest';
import { ACadVersion, CadDocument, DwgReader, DwgWriter, Layout } from '../../../src/index.js';

it('writes no viewport handles for a layout without a block', () => {
  const doc = new CadDocument(ACadVersion.AC1024);
  doc.updateCollections(true, true);
  const layout = new Layout('Detached');
  doc.layouts!.add(layout);
  const result = new DwgReader(DwgWriter.writeToBuffer(doc).slice().buffer).read();
  const restored = result.getCadObject(layout.handle) as Layout;
  expect(restored.name).toBe(layout.name);
  expect(restored.associatedBlock).toBeNull();
  expect(restored.viewports).toEqual([]);
});
