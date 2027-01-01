import { expect, it } from 'vitest';
import { ACadVersion, CadDocument, DwgReader, DwgWriter } from '../../../src/index.js';

it.each([ACadVersion.AC1018, ACadVersion.AC1021])('preserves summary text across pages in %s', version => {
  const doc = new CadDocument(version);
  const info = doc.summaryInfo;
  info.title = '日本語 Grüße €';
  info.comments = 'x'.repeat(640) + ' literal \\U+0041';
  info.properties.set('図面', '東京');
  const restored = new DwgReader(DwgWriter.writeToBuffer(doc).slice().buffer).read().summaryInfo;
  expect(restored.title).toBe(info.title);
  expect(restored.comments).toBe(info.comments);
  expect(restored.properties.get('図面')).toBe('東京');
});
