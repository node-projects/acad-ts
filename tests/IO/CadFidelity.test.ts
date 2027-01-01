import { expect, it } from 'vitest';
import {
  ACadVersion, BlockRecord, Insert, Layer, ClipMode, ImageDefinition, RasterImage, CadDocument, CadDictionaryWithDefault, Color, DwgReader, DwgWriter, DxfReader, DxfWriter,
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

it('samples a full ellipse without repeating its first vertex', () => {
  const ellipse = new Ellipse();
  ellipse.center = new XYZ(3, 4, 0);
  ellipse.majorAxisEndPoint = new XYZ(6, 0, 0);
  ellipse.radiusRatio = 0.5;
  ellipse.normal = new XYZ(0, 0, 2);
  const points = ellipse.polygonalVertexes(4);
  expect(points).toHaveLength(4);
  expect(points[1].x).toBeCloseTo(3, 9);
  expect(points[1].y).toBeCloseTo(7, 9);
  expect(points[3].y).toBeCloseTo(1, 9);
  expect(ellipse.polarCoordinateRelativeToCenter(Math.PI / 2).y).toBeCloseTo(7, 9);
});

it('reads DXF hatch island style', () => {
  expect((readEntity('HATCH', 'AcDbHatch', '75\n1') as Hatch).style).toBe(HatchStyleType.Outer);
});

it('keeps the elevation point out of hatch seeds', () => {
  const hatch = readEntity('HATCH', 'AcDbHatch', '10\n0\n20\n0\n30\n7\n98\n1\n10\n3\n20\n4') as Hatch;
  expect(hatch.elevation).toBe(7);
  expect(hatch.seedPoints).toEqual([new XY(3, 4)]);
});

it.each([0x123456, 0xC2123456 | 0])('prefers gradient RGB %i over the indexed fallback', rgb => {
  const hatch = readEntity('HATCH', 'AcDbHatch', '450\n1\n453\n1\n463\n0\n63\n1\n421\n' + rgb) as Hatch;
  expect(hatch.gradientColor.colors[0].color).toEqual(new Color(0x12, 0x34, 0x56));
});

it('reads a packed gradient color index', () => {
  const hatch = readEntity('HATCH', 'AcDbHatch', '450\n1\n453\n1\n463\n0\n63\n1\n421\n' + (0xC1000005 | 0)) as Hatch;
  expect(hatch.gradientColor.colors[0].color).toEqual(new Color(5));
});

it('recognizes PDFREFERENCE underlays', () => {
  const pdf = readEntity('PDFREFERENCE', 'AcDbUnderlayReference', '10\n4\n20\n5\n30\n0') as PdfUnderlay;
  expect(pdf).toBeInstanceOf(PdfUnderlay);
  expect(pdf.insertPoint).toEqual(new XYZ(4, 5, 0));
});

it('keeps DXF PDF underlay clip vertices and following properties', () => {
  const pdf = readEntity('PDFUNDERLAY', 'AcDbUnderlayReference', '11\n1\n21\n2\n11\n6\n21\n7\n281\n65') as PdfUnderlay;
  expect(pdf.clipBoundaryVertices).toEqual([new XY(1, 2), new XY(6, 7)]);
  expect(pdf.contrast).toBe(65);
});

it('preserves active VPORT display settings in DXF', () => {
  const doc = new CadDocument(ACadVersion.AC1024);
  const [view] = [...doc.vPorts!];
  view.snapRotation = 0.25;
  view.twistAngle = 0.75;
  view.circleZoomPercent = 250;
  view.renderMode = RenderMode.Wireframe;
  const bytes = new Uint8Array(1024 * 1024);
  DxfWriter.writeToStream(bytes, doc);
  const [restored] = [...DxfReader.readFromStream(bytes).vPorts!];
  expect(restored.snapRotation).toBeCloseTo(0.25, 9);
  expect(restored.twistAngle).toBeCloseTo(0.75, 9);
  expect(restored.circleZoomPercent).toBe(250);
  expect(restored.renderMode).toBe(RenderMode.Wireframe);
});

it('resolves both named and default dictionary entries', () => {
  const dxf = '0\nSECTION\n2\nOBJECTS\n0\nDICTIONARY\n5\nA\n100\nAcDbDictionary\n3\nParent\n350\nB\n' +
    '0\nACDBDICTIONARYWDFLT\n5\nB\n330\nA\n100\nAcDbDictionary\n3\nChild\n350\nC\n100\nAcDbDictionaryWithDefault\n340\nC\n' +
    '0\nXRECORD\n5\nC\n330\nB\n100\nAcDbXrecord\n280\n1\n1\ntest\n0\nENDSEC\n0\nEOF\n';
  const dict = DxfReader.readFromStream(new TextEncoder().encode(dxf)).getCadObject(0xb) as CadDictionaryWithDefault;
  expect(dict.defaultEntry?.handle).toBe(0xc);
  expect(dict.getEntry('Child')).toBe(dict.defaultEntry);
});

it('writes each MINSERT spacing once in the uncompressed AC1015 stream', () => {
  const doc = new CadDocument(ACadVersion.AC1015);
  const block = new BlockRecord('Grid');
  doc.blockRecords.add(block);
  const insert = new Insert(block);
  insert.columnCount = 3;
  insert.rowCount = 2;
  insert.columnSpacing = 38.125;
  insert.rowSpacing = 79.875;
  doc.entities.add(insert);
  const bits = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(2).padStart(8, '0')).join('');
  const stream = bits(DwgWriter.writeToBuffer(doc));
  for (const spacing of [38.125, 79.875]) {
    const bytes = new Uint8Array(8);
    new DataView(bytes.buffer).setFloat64(0, spacing, true);
    expect(stream.split(bits(bytes))).toHaveLength(2);
  }
});

it('keeps the same layer when only its name casing changes', () => {
  const doc = new CadDocument();
  const layer = new Layer('Cable');
  doc.layers!.add(layer);
  layer.name = 'CABLE';
  expect(layer.name).toBe('CABLE');
  expect(doc.layers!.tryGetValue('cable')).toBe(layer);
});

it('preserves inside clipping for a DXF raster image', () => {
  const doc = new CadDocument(ACadVersion.AC1024);
  const definition = new ImageDefinition('photo');
  definition.fileName = 'photo.png';
  const image = new RasterImage(definition);
  image.clipMode = ClipMode.Inside;
  image.size = new XY(10, 10);
  image.clipBoundaryVertices.push(new XY(0, 0), image.size);
  doc.entities.add(image);
  const bytes = new Uint8Array(1024 * 1024);
  DxfWriter.writeToStream(bytes, doc);
  const [restored] = [...DxfReader.readFromStream(bytes).entities];
  expect(restored).toBeInstanceOf(RasterImage);
  expect((restored as RasterImage).clipMode).toBe(ClipMode.Inside);
});
