import { expect, it } from 'vitest';
import { ACadVersion } from '../../src/ACadVersion.js';
import { CadDocument } from '../../src/CadDocument.js';
import { CadDictionary } from '../../src/Objects/CadDictionary.js';
import { XRecord } from '../../src/Objects/XRecrod.js';
import { DwgReader } from '../../src/IO/DWG/DwgReader.js';
import { DwgWriter } from '../../src/IO/DWG/DwgWriter.js';
import { DxfReader } from '../../src/IO/DXF/DxfReader.js';
import { DxfWriter } from '../../src/IO/DXF/DxfWriter.js';

const versions = [ACadVersion.AC1012, ACadVersion.AC1014, ACadVersion.AC1015, ACadVersion.AC1018,
  ACadVersion.AC1021, ACadVersion.AC1024, ACadVersion.AC1027, ACadVersion.AC1032];
const cases = versions.flatMap(version => (['dwg', 'ascii', 'binary'] as const).map(format => ({ version, format })));

it.each(cases)('preserves all 2,000 dictionary names and XRecord values ($format, $version)', ({ version, format }) => {
  const document = new CadDocument(version), dictionary = new CadDictionary('LARGE_DICTIONARY');
  for (let index = 0; index < 2000; index++) {
    const record = new XRecord(`RECORD_${index}`);
    record.createEntry(90, index);
    dictionary.add(record);
  }
  document.rootDictionary!.add(dictionary);

  let restored: CadDocument;
  if (format === 'dwg') {
    const bytes = DwgWriter.writeToBuffer(document);
    const reader = new DwgReader(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    reader.configuration.failsafe = false;
    restored = reader.read();
  } else {
    const bytes = new Uint8Array(4 * 1024 * 1024);
    new DxfWriter(bytes, document, format === 'binary').write();
    const reader = new DxfReader(bytes); reader.configuration.failsafe = false;
    restored = reader.read();
  }
  const result = restored.rootDictionary!.getEntry<CadDictionary>('LARGE_DICTIONARY')!;
  expect(result).not.toBeNull();
  expect(result.entryNames).toEqual(dictionary.entryNames);
  for (let index = 0; index < 2000; index++) {
    const record = result.getEntry<XRecord>(`RECORD_${index}`)!;
    expect(record.entries).toHaveLength(1);
    expect(record.entries[0].value).toBe(index);
  }
});
