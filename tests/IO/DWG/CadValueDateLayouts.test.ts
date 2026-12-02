import { expect, it } from 'vitest';
import { DwgObjectReader } from '../../../src/IO/DWG/DwgStreamReaders/DwgObjectReader.js';

it.each([14,16])('reads %s-byte dates from offset views while preserving the SYSTEMTIME weekday slot', size => {
  const storage = new Uint8Array(size+7), bytes = storage.subarray(7), view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const values = size === 16 ? [2026,12,3,23,14,35,47,123] : [2026,12,23,14,35,47,123];
  values.forEach((value,index) => view.setInt16(index*2,value,true));
  const reader = Object.create(DwgObjectReader.prototype);
  Object.defineProperty(reader,'r2007Plus',{value:true});
  Reflect.set(reader,'_mergedReaders',{readBitLong:()=>size,readBytes:()=>bytes});
  const date = Reflect.apply(Reflect.get(reader,'_readDateCadValue'),reader,[]) as Date;
  expect([date.getFullYear(),date.getMonth()+1,date.getDate(),date.getHours(),date.getMinutes(),date.getSeconds(),date.getMilliseconds()]).toEqual([2026,12,23,14,35,47,123]);
});
