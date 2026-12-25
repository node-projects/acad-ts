import { expect, it } from 'vitest';
import { ACadVersion, CadDocument, CadValueType, DwgReader, DwgWriter, Field } from '../../../src/index.js';

it.each([ACadVersion.AC1018, ACadVersion.AC1032])('preserves ordered FIELD child references in %i', version => {
  const doc = new CadDocument();
  doc.header.version = version;
  const parent = new Field();
  parent.value.setValue(1, CadValueType.Long);
  parent.name = 'Parent';
  doc.rootDictionary!.add(parent);
  for (const name of ['First', 'Second']) {
    const child = new Field();
    child.value.setValue(2, CadValueType.Long);
    child.name = name;
    doc.rootDictionary!.add(child);
    parent.children.push(child);
  }
  const result = DwgReader.readFromStream(DwgWriter.writeToBuffer(doc).buffer);
  const restored = result.getCadObject(parent.handle) as Field;
  expect(restored.children.map(f => f.handle)).toEqual(parent.children.map(f => f.handle));
});
