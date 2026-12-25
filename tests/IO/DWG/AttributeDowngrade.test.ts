import { expect, it } from 'vitest';
import { ACadVersion, AttributeDefinition, AttributeType, CadDocument, DwgWriter, MText } from '../../../src/index.js';

it.each([AttributeType.MultiLine, AttributeType.ConstantMultiLine])('warns when downgrading attribute type %i', type => {
  const doc = new CadDocument();
  doc.header.version = ACadVersion.AC1027;
  const att = new AttributeDefinition();
  att.tag = 'TITLE';
  att.value = 'ELEMENTAL';
  att.attributeType = type;
  att.mText = new MText();
  att.mText.value = 'ELEMENTAL\\PQUINTA MONROY';
  doc.entities.add(att);
  const notices: string[] = [];
  DwgWriter.writeToBuffer(doc, null, (_, e) => notices.push(e.message));
  expect(notices).toContainEqual(expect.stringMatching(/Multiline attribute TITLE .*MTEXT is omitted/));
  expect(att.mText.value).toBe('ELEMENTAL\\PQUINTA MONROY');
});
