import { expect, it } from 'vitest';
import { ACadVersion, CadDocument, DimensionStyle, DwgReader, DwgWriter, TextArrowFitType } from '../../src/index.js';

it.each([ACadVersion.AC1015, ACadVersion.AC1032])('round-trips DIMATFIT in %s', version => {
  const doc = new CadDocument(version);
  const style = new DimensionStyle('FitTest');
  style.dimensionTextArrowFit = TextArrowFitType.TextFirst;
  doc.dimensionStyles!.add(style);
  const result = new DwgReader(DwgWriter.writeToBuffer(doc).slice().buffer).read();
  expect(result.dimensionStyles!.get('FitTest').dimensionTextArrowFit).toBe(TextArrowFitType.TextFirst);
});
