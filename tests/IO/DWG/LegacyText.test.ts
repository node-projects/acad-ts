import { expect, it } from 'vitest';
import { ACadVersion, CadDocument, DwgReader, DwgWriter, TextEntity } from '../../../src/index.js';

it.each([ACadVersion.AC1015, ACadVersion.AC1018, ACadVersion.AC1021])('preserves text outside the drawing code page in %i', version => {
  const doc = new CadDocument();
  doc.header.version = version;
  const text = new TextEntity();
  text.height = 2.5;
  text.value = '∅20 café €';
  doc.entities.add(text);
  const restored = DwgReader.readFromStream(DwgWriter.writeToBuffer(doc).buffer);
  const entity = [...restored.entities][0] as TextEntity;
  expect(entity.value).toBe(version < ACadVersion.AC1021 ? '\\U+220520 café €' : text.value);
});
