import { expect, it } from 'vitest';
import { DxfReader } from '../../../src/IO/DXF/DxfReader.js';

it.each([[true,''],[true,'   '],[false,''],[false,'   ']] as const)('retains malformed unnamed table records and the following named record (failsafe=%s, name=%j)', (failsafe,name) => {
  const tables = ['APPID','STYLE','LTYPE','LAYER','UCS','VIEW','BLOCK_RECORD','DIMSTYLE','VPORT'].map((table,index) => {
    const records = table === 'LAYER' ? `0\nLAYER\n5\nA1\n100\nAcDbSymbolTableRecord\n100\nAcDbLayerTableRecord\n2\n${name}\n70\n0\n62\n3\n6\nContinuous\n0\nLAYER\n5\nA2\n100\nAcDbSymbolTableRecord\n100\nAcDbLayerTableRecord\n2\nFollowing\n70\n0\n62\n1\n6\nContinuous\n` : '';
    return `0\nTABLE\n2\n${table}\n5\n${(0x100+index).toString(16)}\n100\nAcDbSymbolTable\n70\n${table === 'LAYER' ? 2 : 0}\n${records}0\nENDTAB\n`;
  }).join('');
  const reader = new DxfReader(new TextEncoder().encode(`0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1032\n0\nENDSEC\n0\nSECTION\n2\nTABLES\n${tables}0\nENDSEC\n0\nEOF\n`));
  reader.configuration.failsafe = failsafe;
  const messages: string[] = []; reader.onNotification = (_,event) => messages.push(event.message);
  const document = reader.read();
  const generated = [...document.layers].find(layer => layer.handle === 0xA1)!;
  expect(generated.name.trim()).not.toBe(''); expect(generated.color.index).toBe(3);
  expect(document.layers.get('Following').color.index).toBe(1);
  expect(messages.filter(message => message.includes('Entry without a name'))).toHaveLength(1);
});
