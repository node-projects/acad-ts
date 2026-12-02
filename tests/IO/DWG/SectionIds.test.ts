import { expect, it } from 'vitest';
import { ACadVersion } from '../../../src/ACadVersion.js';
import { CadDocument } from '../../../src/CadDocument.js';
import { DwgReader } from '../../../src/IO/DWG/DwgReader.js';
import { DwgFileHeaderAC18 } from '../../../src/IO/DWG/FileHeaders/DwgFileHeaderAC18.js';
import { DwgFileHeaderWriterAC18 } from '../../../src/IO/DWG/DwgStreamWriters/DwgFileHeaderWriterAC18.js';
import { DwgSectionDefinition as Section } from '../../../src/IO/DWG/FileHeaders/DwgSectionDefinition.js';

const names = [Section.header,Section.auxHeader,Section.classes,Section.handles,Section.template,Section.objFreeSpace,
  Section.acDbObjects,Section.revHistory,Section.summaryInfo,Section.preview,Section.appInfo,Section.fileDepList,Section.acDsPrototype];

it.each([ACadVersion.AC1018,ACadVersion.AC1024,ACadVersion.AC1027,ACadVersion.AC1032])('writes native section IDs in the map and every masked data-page header (%s)', version => {
  const buffer = new Uint8Array(1024*1024), writer = new DwgFileHeaderWriterAC18(buffer,'utf-8',new CadDocument(version));
  // Deliberately add them in a different order from their native IDs.
  for (const [index,name] of [...names].reverse().entries()) {
    const data = Uint8Array.from({length:name === Section.acDbObjects ? 0x7400+37 : 7},(_,i)=>(i+index+1)&255);
    writer.addSection(name,data,true);
  }
  writer.writeFile();
  const header = new DwgReader(buffer.subarray(0,writer.bytesWritten)).readFileHeader() as DwgFileHeaderAC18;
  expect([...header.descriptors.values()].map(item => item.sectionId)).toEqual([0,13,12,11,10,9,8,7,6,5,4,3,2,1]);
  const empty = header.descriptors.get('')!; expect(empty.pageCount).toBe(0); expect(empty.compressedSize).toBe(0);
  for (const [index,name] of names.entries()) {
    const descriptor = header.descriptors.get(name)!; expect(descriptor.sectionId).toBe(index+1);
    for (const page of descriptor.localSections) {
      const actual = new DataView(buffer.buffer).getUint32(page.seeker+4,true) ^ (0x4164536B ^ page.seeker);
      expect(actual,`${name} page ${page.pageNumber}`).toBe(index+1);
    }
  }
  expect(header.descriptors.get(Section.acDbObjects)!.pageCount).toBe(2);
});
