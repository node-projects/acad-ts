import { expect, it } from 'vitest';
import { ACadVersion, CadDocument, Color, DwgReader, DwgWriter, DxfReader, DxfWriter, Line, XYZ } from '../../src/index.js';
import { Field } from '../../src/Objects/Field.js';
import { CadValueType } from '../../src/CadValueType.js';
import { CadValueUnitType } from '../../src/CadValueUnitType.js';
import { LineWeightType } from '../../src/Types/LineWeightType.js';
import { LwPolyline, LwPolylineVertex } from '../../src/Entities/LwPolyline.js';
import { MText } from '../../src/Entities/MText.js';
import { Insert } from '../../src/Entities/Insert.js';
import { BlockRecord } from '../../src/Tables/BlockRecord.js';
import { ExtendedData } from '../../src/XData/ExtendedData.js';
import { ExtendedDataBinaryChunk } from '../../src/XData/ExtendedDataBinaryChunk.js';
import { ExtendedDataLayer } from '../../src/XData/ExtendedDataLayer.js';
import { DimensionAngular2Line } from '../../src/Entities/DimensionAngular2Line.js';
import { DimensionAngular3Pt } from '../../src/Entities/DimensionAngular3Pt.js';
import { DimensionArc } from '../../src/Entities/DimensionArc.js';
import { DwgLZ77AC18Decompressor } from '../../src/IO/DWG/DwgStreamReaders/DwgLZ77AC18Decompressor.js';
import { DwgStreamReaderAC15 } from '../../src/IO/DWG/DwgStreamReaders/DwgStreamReaderAC15.js';

function dxf(document: CadDocument, binary = false): CadDocument {
  const buffer = new Uint8Array(1024 * 1024);
  new DxfWriter(buffer, document, binary).write();
  return new DxfReader(buffer).read();
}
function dwg(document: CadDocument): CadDocument {
  return DwgReader.readFromStream(DwgWriter.writeToBuffer(document).buffer);
}

it.each([false, true])('preserves FIELD date bytes, units, format and empty metadata in DXF (binary=%s)', binary => {
  const doc = new CadDocument(), field = new Field(); field.name = 'DateField'; doc.rootDictionary!.add(field);
  const date = new Date(2026, 11, 23, 14, 35, 47, 123);
  field.value.setValue(date, CadValueType.Date); field.value.units = CadValueUnitType.Distance;
  field.value.format = 'yyyy-MM-dd'; field.value.formattedValue = '2026-12-23';
  const restored = dxf(doc, binary).getCadObject(field.handle) as Field;
  expect(restored.value.value).toEqual(date);
  expect(restored.value.units).toBe(field.value.units);
  expect(restored.value.format).toBe(field.value.format);
  expect(restored.value.formattedValue).toBe(field.value.formattedValue);
  field.value.isEmpty = true;
  const empty = (dxf(doc, binary).getCadObject(field.handle) as Field).value;
  expect(empty.isEmpty).toBe(true); expect(empty.value).toBeNull(); expect(empty.format).toBe(field.value.format);
});

it.each([ACadVersion.AC1018, ACadVersion.AC1021, ACadVersion.AC1024, ACadVersion.AC1032])('round-trips ByEntity color, current lineweight and MText extents in DWG %s', version => {
  const doc = new CadDocument(version); doc.header.currentEntityColor = Color.byEntity; doc.header.currentEntityLineWeight = LineWeightType.W53;
  const text = new MText(); text.value = 'Extents'; text.verticalHeight = 17.25; text.horizontalWidth = 32.75; text.color = Color.byEntity; doc.entities.add(text);
  const restored = dwg(doc), entity = [...restored.entities][0] as MText;
  expect(restored.header.currentEntityColor.index).toBe(257); expect(entity.color.index).toBe(257);
  expect(restored.header.currentEntityLineWeight).toBe(LineWeightType.W53);
  expect(entity.verticalHeight).toBe(17.25); expect(entity.horizontalWidth).toBe(32.75);
});

it.each(['dwg', 'ascii', 'binary'] as const)('preserves interspersed zero/nonzero lightweight vertex IDs (%s)', format => {
  const doc = new CadDocument(ACadVersion.AC1024), polyline = new LwPolyline();
  for (const [index, id] of [15, 0, 27].entries()) { const vertex = new LwPolylineVertex(); vertex.location.x = index; vertex.id = id; polyline.vertices.push(vertex); }
  doc.entities.add(polyline);
  const restored = format === 'dwg' ? dwg(doc) : dxf(doc, format === 'binary');
  expect(([...restored.entities][0] as LwPolyline).vertices.map(vertex => vertex.id)).toEqual([15, 0, 27]);
});

it('explodes a rotated MINSERT grid without scaling its spacing or changing its block', () => {
  const block = new BlockRecord('Grid'); block.entities.add(new Line(new XYZ(1, 0, 0), new XYZ(2, 0, 0)));
  const insert = new Insert(block); insert.rowCount = 2; insert.columnCount = 3; insert.rowSpacing = 10; insert.columnSpacing = 20; insert.rotation = Math.PI / 2; insert.xScale = 2;
  const points = [...insert.explode()].map(entity => (entity as Line).startPoint);
  expect(points).toHaveLength(6);
  expect(points.map(point => [Math.round(point.x), Math.round(point.y)])).toEqual([[0, 2], [0, 22], [0, 42], [-10, 2], [-10, 22], [-10, 42]]);
  expect(([...block.entities][0] as Line).startPoint.x).toBe(1);
});

it('clones XData buffers independently and writes layer references as names', () => {
  const doc = new CadDocument(), line = new Line(), bytes = new ExtendedDataBinaryChunk(new Uint8Array([1, 2, 3])); doc.entities.add(line);
  const layer = doc.layers.get('0');
  line.extendedData.addByName('ACAD', new ExtendedData([bytes, new ExtendedDataLayer(layer.handle)]));
  const copy = line.clone(); const copied = copy.extendedData.getByName('ACAD').records[0] as ExtendedDataBinaryChunk;
  copied.value[0] = 9; expect(bytes.value[0]).toBe(1);
  const restored = [...dxf(doc).entities][0];
  expect(restored.extendedData.getByName('ACAD').records.some(record => record instanceof ExtendedDataLayer && record.resolveReference(restored.document!)?.name === '0')).toBe(true);
});

it.each([DimensionAngular2Line, DimensionAngular3Pt, DimensionArc])('returns zero for one missing angular dimension vector (%s)', Type => {
  const dimension = new Type(); dimension.firstPoint = new XYZ(5, 0, 0);
  expect(dimension.measurement).toBe(0);
});

it.each([[], [0], [1, 2], [0x20], [0, 0, 0], [0x12, 0, 0]])('rejects truncated AC18 opcodes promptly (%j)', bytes => {
  expect(() => DwgLZ77AC18Decompressor.decompress(new Uint8Array(bytes), 0, 100)).toThrow();
});

it('rejects invalid DWG byte lengths before allocating', () => {
  const reader = new DwgStreamReaderAC15(new Uint8Array(2), true);
  for (const length of [-1, 3, 0x7fffffff, NaN]) expect(() => reader.readBytes(length)).toThrow();
});
