import { describe, expect, it } from 'vitest';
import { ACadVersion } from '../../src/ACadVersion.js';
import { CadDocument } from '../../src/CadDocument.js';
import { Color } from '../../src/Color.js';
import { Circle } from '../../src/Entities/Circle.js';
import { Insert } from '../../src/Entities/Insert.js';
import { Line } from '../../src/Entities/Line.js';
import { Ole2Frame } from '../../src/Entities/Ole2Frame.js';
import { Viewport } from '../../src/Entities/Viewport.js';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { TestVariables } from '../TestVariables.js';
import { DwgReader } from '../../src/IO/DWG/DwgReader.js';
import { DwgWriter } from '../../src/IO/DWG/DwgWriter.js';
import { MLineStyle, MLineStyleElement } from '../../src/Objects/MLineStyle.js';
import { BlockRecord } from '../../src/Tables/BlockRecord.js';
import { Layer } from '../../src/Tables/Layer.js';
import { LayerFlags } from '../../src/Tables/LayerFlags.js';
import { UscIconType } from '../../src/Tables/VPort.js';
import { XYZ } from '../../src/Math/XYZ.js';

function roundTrip(document: CadDocument): CadDocument {
  const bytes = DwgWriter.writeToBuffer(document);
  return DwgReader.readFromStream(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
}

function sample(): CadDocument {
  const document = new CadDocument(ACadVersion.AC1024);
  document.updateCollections(true, true);
  const inner = new BlockRecord('inner');
  inner.entities.add(new Line(new XYZ(0, 0, 0), new XYZ(1, 0, 0)));
  document.blockRecords.add(inner);
  const outer = new BlockRecord('outer');
  outer.entities.add(new Circle(new XYZ(0, 0, 0), 0.5));
  outer.entities.add(new Insert(inner));
  outer.preview = Uint8Array.from({ length: 32 }, (_, i) => i);
  document.blockRecords.add(outer);
  document.entities.add(new Insert(outer));
  const frozen = new Layer('frozen'); frozen.flags = LayerFlags.Frozen; document.layers.add(frozen);
  const newViewports = new Layer('frozen-in-new-viewports'); newViewports.flags = LayerFlags.FrozenNewViewports; document.layers.add(newViewports);
  const continuous = [...document.lineTypes].find(t => t.name === 'Continuous')!;
  const style = new MLineStyle('wall');
  const element = new MLineStyleElement(); element.offset = 0.5; element.lineType = continuous; element.color = new Color(1);
  style.addElement(element);
  document.mLineStyles!.add(style);
  for (const dimStyle of document.dimensionStyles) dimStyle.dimensionTextArrowFit = 1;
  for (const vport of document.vPorts) vport.ucsIconDisplay = UscIconType.OnLower;
  const ole = new Ole2Frame(); ole.binaryData = Uint8Array.from({ length: 16 }, (_, i) => i); ole.isPaperSpace = true; ole.lockAspect = 2;
  document.entities.add(ole);
  return document;
}

describe('DWG writer keeps data that the DWG reader decodes', () => {
  it('nested block references are listed in the block record', () => {
    const read = roundTrip(sample());
    expect([...read.blockRecords].find(r => r.name === 'inner')!.insertHandles).toHaveLength(1);
  });

  it('block preview bytes', () => {
    const read = roundTrip(sample());
    expect([...([...read.blockRecords].find(r => r.name === 'outer')!.preview ?? [])]).toEqual(Array.from({ length: 32 }, (_, i) => i));
  });

  it('layer frozen / frozen-in-new-viewports bits', () => {
    const read = roundTrip(sample());
    const mask = LayerFlags.Frozen | LayerFlags.FrozenNewViewports;
    expect([...read.layers].find(l => l.name === 'frozen')!.flags & mask).toBe(LayerFlags.Frozen);
    expect([...read.layers].find(l => l.name === 'frozen-in-new-viewports')!.flags & mask).toBe(LayerFlags.FrozenNewViewports);
  });

  it('MLINESTYLE element linetype (pre-R2018 index)', () => {
    const read = roundTrip(sample());
    expect([...read.mLineStyles!].find(s => s.name === 'wall')!.elements.map(e => e.lineType?.name)).toEqual(['Continuous']);
  });

  it('DIMSTYLE DIMATFIT', () => {
    expect([...roundTrip(sample()).dimensionStyles].every(d => d.dimensionTextArrowFit === 1)).toBe(true);
  });

  it('VPORT UCSICON bits', () => {
    expect([...roundTrip(sample()).vPorts].map(v => v.ucsIconDisplay)).toEqual([UscIconType.OnLower]);
  });

  it('R2000+ header flags (LWDISPLAY, XEDIT, EXTNAMES, OLESTARTUP, ENDCAPS, JOINSTYLE)', () => {
    const document = sample();
    Object.assign(document.header!, { xEdit: true, extendedNames: true, displayLineWeight: true, loadOLEObject: true, endCaps: 2, joinStyle: 1 });
    const h = roundTrip(document).header!;
    expect([h.xEdit, h.extendedNames, h.displayLineWeight, h.loadOLEObject, h.endCaps, h.joinStyle]).toEqual([true, true, true, true, 2, 1]);
  });

  it('OLE2FRAME tile mode and lock-aspect byte', () => {
    const ole = [...roundTrip(sample()).entities].find(e => e instanceof Ole2Frame) as Ole2Frame;
    expect([ole.isPaperSpace, ole.lockAspect]).toEqual([true, 2]);
  });

  it('layer material and plot style references survive a DWG -> DWG round trip', () => {
    const first = roundTrip(sample());
    const zero = (d: CadDocument) => [...d.layers].find(l => l.name === '0')!;
    const material = [...first.materials!].find(m => m.name.toUpperCase() === 'GLOBAL');
    if (material) zero(first).material = material;
    const before = zero(first).material?.name ?? null;
    const second = roundTrip(first);
    expect(zero(second).material?.name ?? null).toBe(before);
    expect(zero(second).plotStyleName).toBe(zero(first).plotStyleName);
  });
});

function readSample(name: string): CadDocument {
  const bytes = readFileSync(path.join(TestVariables.samplesFolder, name));
  return DwgReader.readFromStream(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
}

function snapshot(document: CadDocument) {
  return {
    layouts: [...(document.layouts ?? [])].map(l => [l.name, l.minLimits.x, l.minLimits.y, l.maxLimits.x, l.maxLimits.y]).sort(),
    viewports: [...document.blockRecords].flatMap(r => [...r.entities]).filter(e => e instanceof Viewport)
      .map(v => [v.handle, (v as Viewport).visualStyle?.name ?? null]).sort(),
    vports: [...document.vPorts].map(v => [v.name, v.ucsIconDisplay, v.visualStyle?.name ?? null]),
    layers: [...document.layers].map(l => [l.name, l.flags, l.material?.name ?? null, l.plotStyleName]).sort(),
    // References to handles that do not exist in the file cannot be written again.
    inserts: [...document.blockRecords].map(r => [r.name, [...r.insertHandles].filter(h => document.getCadObject(h) != null).sort()]).sort(),
    previews: [...document.blockRecords].map(r => [r.name, r.preview?.length ?? 0]).sort(),
    mlineStyles: [...(document.mLineStyles ?? [])].map(s => [s.name, s.elements.map(e => e.lineType?.name ?? null)]).sort(),
    dimAtFit: [...document.dimensionStyles].map(d => [d.name, d.dimensionTextArrowFit]).sort(),
    headerFlags: [document.header!.xEdit, document.header!.extendedNames, document.header!.displayLineWeight, document.header!.loadOLEObject, document.header!.endCaps, document.header!.joinStyle],
  };
}

describe.each(['sample_AC1015.dwg', 'sample_AC1018.dwg', 'sample_AC1024.dwg', 'sample_AC1027.dwg', 'sample_AC1032.dwg'])('DWG -> DWG round trip of %s', name => {
  it('keeps layouts, viewports, VPORTs, layers, block records, MLINESTYLEs and DIMSTYLEs', () => {
    const original = readSample(name);
    expect(snapshot(roundTrip(original))).toEqual(snapshot(readSample(name)));
  });
});
