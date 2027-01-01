import { expect, it } from 'vitest';
import { ACadVersion, CadDocument, ColumnType, DwgReader, DwgWriter, MText } from '../../src/index.js';

it('preserves the dynamic column count without writing explicit heights', () => {
  let doc = new CadDocument(ACadVersion.AC1032);
  const text = new MText();
  text.value = 'Dynamic columns';
  text.isAnnotative = false;
  Object.assign(text.columnData, { columnType: ColumnType.DynamicColumns, autoHeight: true, heights: [20, 30, 40], width: 80, gutter: 12 });
  doc.entities.add(text);
  for (let i = 0; i < 2; i++) {
    doc = new DwgReader(DwgWriter.writeToBuffer(doc).slice().buffer).read();
    const columns = (doc.getCadObject(text.handle) as MText).columnData;
    expect(columns.heights).toEqual([]);
    expect(columns.columnCount).toBe(3);
    expect(columns.clone().columnCount).toBe(3);
  }
});
