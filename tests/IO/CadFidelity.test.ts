import { expect, it } from 'vitest';
import {
  ACadVersion, CadDocument, CadDictionaryWithDefault, Color, DwgReader, DwgWriter, DxfReader, DxfWriter,
  Ellipse, GradientColor, Hatch, HatchGradientPattern, HatchStyleType, PdfUnderlay, RenderMode,
  TextEntity, TextHorizontalAlignment, Transform, XY, XYZ,
} from '../../src/index.js';

function readEntity(name: string, subclass: string, codes: string) {
  const dxf = `0\nSECTION\n2\nENTITIES\n0\n${name}\n5\n11\n100\nAcDbEntity\n8\n0\n100\n${subclass}\n${codes}\n0\nENDSEC\n0\nEOF\n`;
  return [...DxfReader.readFromStream(new TextEncoder().encode(dxf)).entities][0];
}

function roundtrip(doc: CadDocument) {
  return new DwgReader(DwgWriter.writeToBuffer(doc).slice().buffer).read();
}

it('preserves both days and the time of day in DWG timers', () => {
  const doc = new CadDocument(ACadVersion.AC1024);
  doc.header.totalEditingTime = 273906789;
  doc.header.userElapsedTimeSpan = 86399999;
  const header = roundtrip(doc).header;
  expect(header.totalEditingTime).toBe(273906789);
  expect(header.userElapsedTimeSpan).toBe(86399999);
});

it('keeps dimension line suppression independent of extension lines', () => {
  const doc = new CadDocument(ACadVersion.AC1024);
  doc.header.dimensionSuppressFirstExtensionLine = false;
  doc.header.dimensionSuppressSecondExtensionLine = true;
  doc.header.dimensionSuppressFirstDimensionLine = true;
  doc.header.dimensionSuppressSecondDimensionLine = false;
  const header = roundtrip(doc).header;
  expect(header.dimensionSuppressFirstDimensionLine).toBe(true);
  expect(header.dimensionSuppressSecondDimensionLine).toBe(false);
  expect(header.dimensionSuppressFirstExtensionLine).toBe(false);
  expect(header.dimensionSuppressSecondExtensionLine).toBe(true);
});

it('clones gradient stops independently', () => {
  const source = new HatchGradientPattern();
  const stop = new GradientColor();
  stop.value = 0.25;
  source.colors.push(stop);
  source.clone().colors[0].value = 0.75;
  expect(source.colors[0].value).toBe(0.25);
});

it('transforms justified text alignment points', () => {
  const text = new TextEntity();
  text.horizontalAlignment = TextHorizontalAlignment.Center;
  text.alignmentPoint = new XYZ(2, 4, 0);
  text.applyTransform(Transform.createTranslation(new XYZ(1, 2, 0)));
  expect(text.alignmentPoint).toEqual(new XYZ(3, 6, 0));
});
