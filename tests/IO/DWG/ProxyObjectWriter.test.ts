import { expect, it } from 'vitest';
import { ACadVersion, CadDocument, DwgReader, DwgWriter, ProxyObject } from '../../../src/index.js';

it.each([ACadVersion.AC1015, ACadVersion.AC1018, ACadVersion.AC1021])('omits unsupported proxy objects and their dictionary entries in %i', version => {
  const doc = new CadDocument();
  doc.header.version = version;
  const proxy = new ProxyObject();
  proxy.name = 'TRACESTORE';
  proxy.data = Uint8Array.of(1, 2, 3);
  doc.rootDictionary!.add(proxy);
  const notices: string[] = [];
  const bytes = DwgWriter.writeToBuffer(doc, null, (_, e) => notices.push(e.message));
  expect(notices.filter(m => m.includes('Skipping ProxyObject TRACESTORE'))).toHaveLength(1);
  const warnings: string[] = [];
  const restored = DwgReader.readFromStream(bytes.buffer, (_, e) => warnings.push(e.message));
  expect(restored.getCadObject(proxy.handle)).toBeNull();
  expect(restored.rootDictionary!.entryNames).not.toContain(proxy.name);
  expect(warnings.join(' ')).not.toContain(proxy.name);
});
