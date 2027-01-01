import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { DwgReader } from '../../../src/IO/DWG/DwgReader.js';
import { ACadVersion } from '../../../src/ACadVersion.js';
import { Viewport } from '../../../src/Entities/Viewport.js';

it.each([[ACadVersion.AC1009, 'AC1009', 156], [ACadVersion.AC1006, 'AC1006', 155]] as const)('reads upstream legacy DWG %s without dropping entities', (version, name, count) => {
  const bytes = readFileSync(`tests/fixtures/legacy-dwg/upstream_${name}.dwg`);
  const warnings: string[] = [];
  const reader = new DwgReader(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), (_, event) => warnings.push(event.message));
  reader.configuration.failsafe = false;
  const document = reader.read();
  expect(document.header.version).toBe(version);
  expect([...document.entities]).toHaveLength(count);
  if (version === ACadVersion.AC1009) {
    expect([...document.entities].some(e => e instanceof Viewport)).toBe(false);
    const viewports = [...document.paperSpace!.entities].filter(e => e instanceof Viewport).sort((a, b) => b.width - a.width);
    expect(viewports).toHaveLength(2);
    expect(viewports[0].width).toBeCloseTo(23.757575, 6);
    expect(viewports[1].width).toBeCloseTo(9.087999, 6);
    expect(viewports.map(v => v.handle)).toEqual([0x267, 0x26b]);
    for (const viewport of viewports) expect(viewport.owner).toBe(document.paperSpace);
  }
  expect([...document.layers]).toHaveLength(21);
  expect([...document.blockRecords]).toHaveLength(version === ACadVersion.AC1009 ? 103 : 102);
  expect(document.header.dimensionTextHeight).toBeCloseTo(0.18);
  expect(warnings).toEqual([]);
});
