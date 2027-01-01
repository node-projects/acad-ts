import { expect, it } from 'vitest';
import { ACadVersion, CadDocument, DwgObjectWriter } from '../../src/index.js';

it('ends a local DWG text style with a null hard pointer', () => {
  const doc = new CadDocument(ACadVersion.AC1032);
  const writer = new DwgObjectWriter(new Uint8Array(65536), doc, 'ascii');
  writer.write();
  const data = writer.getWrittenData();
  let pos = writer.map.get(doc.textStyles!.get('Standard').handle)!;
  const size = data[pos++] | (data[pos++] << 8);
  let bits = 0, shift = 0, byte;
  do {
    byte = data[pos++];
    bits |= (byte & 127) << shift;
    shift += 7;
  } while (byte & 128);
  // Skip the handle stream's trailing padding to inspect the last handle.
  const end = size * 8 - bits % 8;
  let last = 0;
  for (let i = end - 8; i < end; i++) last = last * 2 + ((data[pos + (i >> 3)] >> (7 - i % 8)) & 1);
  expect(last).toBe(0x50);
});
