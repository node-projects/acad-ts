import { expect, it } from 'vitest';
import { DwgStreamReaderAC15 } from '../../../src/IO/DWG/DwgStreamReaders/DwgStreamReaderAC15.js';

it('reads big-endian handles directly and rejects oversized and truncated handles', () => {
  expect(new DwgStreamReaderAC15(new Uint8Array([0x22, 0x12, 0x34]), true).handleReference()).toBe(0x1234);
  for (const bytes of [[0x29], [0x22, 0x12]]) expect(() => new DwgStreamReaderAC15(new Uint8Array(bytes), true).handleReference()).toThrow();
});

it('preserves bit alignment and the last valid byte when a handle is truncated', () => {
  const reader = new DwgStreamReaderAC15(new Uint8Array([0x11, 0x09, 0x1a, 0]), true);
  reader.readBit();
  expect(reader.handleReference()).toBe(0x1234);
  const truncated = new DwgStreamReaderAC15(new Uint8Array([0x11, 0x09, 0x1a]), true);
  truncated.readBit(); expect(() => truncated.handleReference()).toThrow();
  expect(Reflect.get(truncated, '_lastByte')).toBe(0x1a);
});
