import { expect, it } from 'vitest';
import { AppId, CadValueType, DwgReader, DwgWriter, ExtendedDataString, TableEntity } from '../../../src/index.js';
import { readFileAsArrayBuffer } from '../../testHelpers.js';
import { TestVariables } from '../../TestVariables.js';

function readTableSample(version: string) {
  const reader = new DwgReader(readFileAsArrayBuffer(TestVariables.samplesFolder + '/sample_' + version + '.dwg'));
  reader.configuration.ignoreProxyGraphics = false;
  return reader.read();
}

it.each([
  ['AC1018', 0xf74],
  ['AC1021', 0xf0b],
] as const)('exposes typed block handles in table cells in %s', (version, secondHandle) => {
  const doc = readTableSample(version);
  const table = doc.getCadObject(0xa35) as TableEntity;
  for (const [column, handle] of [[3, 0xa0b], [4, secondHandle]] as const) {
    const blocks = table.rows[1].cells[column].contents.filter(content => content.blockRecord != null);
    expect(blocks).toHaveLength(1);
    expect(blocks[0].blockRecord!.handle).toBe(handle);
    expect(blocks[0].cadValue.value).toBe(blocks[0].blockRecord);
    expect(blocks[0].cadValue.valueType).toBe(CadValueType.Handle);
  }
});

it.each(['AC1014', 'AC1015'])('resolves the stored ACAD_TABLE block and transform in %s', version => {
  const doc = readTableSample(version);
  const table = doc.getCadObject(0x528) as TableEntity;
  expect(table).toBeInstanceOf(TableEntity);
  expect(table.block).toBe(doc.getCadObject(0x570));
  expect(table.block!.name).toBe('*T9');
  expect(table.insertPoint.x).toBeCloseTo(774.865723661128, 9);
  expect(table.insertPoint.y).toBeCloseTo(48.538786038098586, 9);
  expect(table.rows).toHaveLength(7);
  expect(table.columns).toHaveLength(3);
  expect(table.proxyGeometries.length).toBeGreaterThan(0);
  expect((doc.getCadObject(0xa35) as TableEntity).block!.name).toBe('*T16');
});

it('preserves the AC1015 table block, transform and arbitrary application XData together', () => {
  const doc = readTableSample('AC1015');
  const table = doc.getCadObject(0x528) as TableEntity;
  expect(table).toBeInstanceOf(TableEntity);
  table.xScale = 2;
  table.yScale = 3;
  table.rotation = 0.5;
  const app = new AppId('ACE_TABLE_TYPE');
  doc.appIds!.add(app);
  table.extendedData.addWithRecords(app, [new ExtendedDataString('TEST')]);
  const result = new DwgReader(DwgWriter.writeToBuffer(doc).slice().buffer).read().getCadObject(table.handle) as TableEntity;
  expect(result.block!.handle).toBe(table.block!.handle);
  expect(result.insertPoint).toEqual(table.insertPoint);
  expect([result.xScale, result.yScale, result.rotation]).toEqual([2, 3, 0.5]);
  expect(result.extendedData.getByName(app.name).records[0].rawValue).toBe('TEST');
});
