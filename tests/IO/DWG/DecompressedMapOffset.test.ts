import { expect, it } from 'vitest';
import { ACadVersion } from '../../../src/ACadVersion.js';
import { CadDocument } from '../../../src/CadDocument.js';
import { DwgReader } from '../../../src/IO/DWG/DwgReader.js';
import { DwgFileHeaderAC18 } from '../../../src/IO/DWG/FileHeaders/DwgFileHeaderAC18.js';
import { DwgFileHeaderWriterAC18 } from '../../../src/IO/DWG/DwgStreamWriters/DwgFileHeaderWriterAC18.js';
import { DwgSectionDefinition } from '../../../src/IO/DWG/FileHeaders/DwgSectionDefinition.js';

const pageSize = 0x7400;

function fileWithGap(compressedSize: number): Uint8Array {
  const buffer = new Uint8Array(1024 * 1024);
  const writer = new DwgFileHeaderWriterAC18(buffer, 'utf-8', new CadDocument(ACadVersion.AC1018));
  writer.addSection(DwgSectionDefinition.header, new Uint8Array(3 * pageSize).fill(1), false);
  const descriptor = writer.fileHeader.descriptors.get(DwgSectionDefinition.header)!;
  // Two real pages, one omitted zero page, then the last real page.
  descriptor.localSections[2].offset = 3 * pageSize;
  descriptor.localSections[2].compressedSize = compressedSize;
  descriptor.compressedSize = 4 * pageSize;
  writer.writeFile();
  return buffer.subarray(0, writer.bytesWritten);
}

it('retains a valid implicit zero page between physical DWG pages', () => {
  const header = new DwgReader(fileWithGap(pageSize)).readFileHeader() as DwgFileHeaderAC18;
  const pages = header.descriptors.get(DwgSectionDefinition.header)!.localSections;
  expect(pages.map(page => page.offset)).toEqual([0, pageSize, 2 * pageSize, 3 * pageSize]);
  expect(pages.map(page => page.isEmpty)).toEqual([false, false, true, false]);
});

it('validates cumulative decompressed position rather than only the gap length', () => {
  // The gap fits the ratio limit for one byte, but its cumulative position does not.
  expect(pageSize).toBeLessThan(0x10000);
  expect(3 * pageSize).toBeGreaterThan(0x10000);
  expect(() => new DwgReader(fileWithGap(1)).readFileHeader()).toThrow(/Invalid DWG page sizes/);
});
