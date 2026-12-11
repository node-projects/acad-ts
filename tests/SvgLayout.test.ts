import { describe, expect, it } from 'vitest';
import { Line } from '../src/Entities/Line.js';
import { XYZ } from '../src/Math/XYZ.js';
import { SvgConfiguration } from '../src/IO/SVG/SvgConfiguration.js';
import { SvgDocumentBuilder } from '../src/IO/SVG/SvgDocumentBuilder.js';
import { SvgXmlWriter } from '../src/IO/SVG/SvgXmlWriter.js';
import { BlockRecord } from '../src/Tables/BlockRecord.js';
import { Leader, LeaderPathType } from '../src/Entities/Leader.js';
import { Color } from '../src/Color.js';
import { Arc } from '../src/Entities/Arc.js';
import { Circle } from '../src/Entities/Circle.js';
import { MText } from '../src/Entities/MText.js';
import { Layer } from '../src/Tables/Layer.js';
import { Hatch, HatchBoundaryPath, HatchBoundaryPathPolyline, HatchPattern, TextEntity, TextStyle, FontFlags, Insert, AttributeDefinition } from '../src/index.js';

describe('SvgLayoutTests', () => {
  it('reuses explicit solid blocks and applies insertion scale and rotation', () => {
    const symbol = new BlockRecord('Icon');
    const hatch = new Hatch(); hatch.isSolid = true; hatch.pattern = HatchPattern.solid; hatch.color = new Color(220, 40, 15);
    const edge = new HatchBoundaryPathPolyline(); edge.isClosed = true;
    edge.vertices = [new XYZ(0, 0), new XYZ(1, 0), new XYZ(1, 1), new XYZ(0, 1)];
    hatch.paths.push(new HatchBoundaryPath([edge])); symbol.entities.add(hatch);
    const model = BlockRecord.modelSpace;
    for (const x of [10, 40]) {
      const insert = new Insert(); insert.block = symbol; insert.insertPoint = new XYZ(x, 20);
      insert.xScale = 2; insert.yScale = 3; insert.rotation = Math.PI / 2; model.entities.add(insert);
    }
    const writer = new SvgXmlWriter(new ArrayBuffer(0), new SvgConfiguration()); writer.writeBlock(model);
    const svg = writer.getOutput();
    expect((svg.match(/<defs>/g) ?? []).length).toBe(1);
    expect((svg.match(/<use\b/g) ?? []).length).toBe(2);
    expect((svg.match(/<path\b/g) ?? []).length).toBe(1);
    expect(svg).not.toContain('data-handle');
    const config = new SvgConfiguration();
    config.writeObjectIds = true;
    const pickingWriter = new SvgXmlWriter(new ArrayBuffer(0), config);
    pickingWriter.writeBlock(model);
    expect(pickingWriter.getOutput()).not.toContain('<use');
    expect(pickingWriter.getOutput().match(/<path\b/g)).toHaveLength(2);
    const matrices = [...svg.matchAll(/matrix\(([^)]+)\)/g)].map(match => match[1].split(',').map(Number));
    expect(matrices).toHaveLength(2);
    for (const [i, matrix] of matrices.entries()) {
      expect(matrix[0]).toBeCloseTo(0); expect(matrix[1]).toBeCloseTo(2);
      expect(matrix[2]).toBeCloseTo(-3); expect(matrix[3]).toBeCloseTo(0);
      expect(matrix.slice(4)).toEqual([i ? 40 : 10, 20]);
    }
  });
  it.each(['block', 'layout'])('marks picked entities and attributes in a %s', target => {
    const inner = new BlockRecord('Inner');
    const line = new Line(new XYZ(), new XYZ(10, 5));
    inner.entities.add(line);
    line.handle = 0x5C;

    const definition = new AttributeDefinition();
    definition.tag = 'NAME';
    definition.value = 'Definition label';
    inner.entities.add(definition);
    const nested = new Insert(inner);
    nested.attributes[0].value = 'Instance label';
    nested.attributes[0].handle = 0x6D;
    const outer = new BlockRecord('Outer');
    outer.entities.add(nested);
    nested.handle = 0x41;

    const record = target === 'layout' ? BlockRecord.paperSpace : BlockRecord.modelSpace;
    const insert = new Insert(outer);
    record.entities.add(insert);
    insert.handle = 0x2F;
    const sibling = new Line(new XYZ(1, 2), new XYZ(2, 3));
    record.entities.add(sibling);
    sibling.handle = 0x7E;

    const config = new SvgConfiguration();
    config.writeObjectIds = true;
    const writer = new SvgXmlWriter(new ArrayBuffer(0), config);
    if (target === 'layout') {
      writer.writeLayout(record.layout!);
    } else {
      writer.writeBlock(record);
    }

    const svg = writer.getOutput();
    expect(svg).toContain('<g data-handle="2F">');
    expect(svg).toContain('<g data-handle="41" data-block-path="2F">');
    expect(svg).toContain('<g data-handle="5C" data-block-path="2F/41">');
    expect(svg).toMatch(/<g data-handle="6D" data-block-path="2F\/41">\s+<!-- ATTRIB/);
    expect(svg).toContain('Instance label');
    expect(svg).not.toContain('Definition label');
    expect(svg).toContain('<g data-handle="7E">');
  });

  it('resolves ByBlock colors for nested inserts and top-level text', () => {
    const inner = new BlockRecord('Inner');
    const line = new Line(new XYZ(), new XYZ(10, 5));
    line.color = Color.byBlock;
    inner.entities.add(line);
    const text = new TextEntity('Inside');
    text.color = Color.byBlock;
    inner.entities.add(text);

    const outer = new BlockRecord('Outer');
    const nested = new Insert(inner);
    nested.color = Color.byBlock;
    outer.entities.add(nested);

    const model = BlockRecord.modelSpace;
    const red = new Insert(outer);
    red.color = Color.red;
    model.entities.add(red);
    const green = new Insert();
    green.block = outer;
    green.insertPoint = new XYZ(20, 0);
    green.layer = new Layer('Green');
    green.layer.color = new Color(3);
    green.color = Color.byLayer;
    model.entities.add(green);
    const mtext = new MText();
    mtext.value = 'Outside';
    mtext.color = Color.byBlock;
    model.entities.add(mtext);

    const writer = new SvgXmlWriter(new ArrayBuffer(0), new SvgConfiguration());
    writer.writeBlock(model);
    const svg = writer.getOutput();
    const strokes = [...svg.matchAll(/<line[^>]*stroke="([^"]+)"/g)].map(match => match[1]);
    const fills = [...svg.matchAll(/<text[^>]*fill="([^"]+)"/g)].map(match => match[1]);
    expect(strokes).toEqual(['rgb(255,0,0)', 'rgb(0,255,0)']);
    expect(fills).toEqual(['rgb(255,0,0)', 'rgb(0,255,0)', 'rgb(255,255,255)']);
    expect(line.color.isByBlock).toBe(true);
  });

  it('renders separate solid hatch colors and valid symbol-font attributes', () => {
    const record = BlockRecord.modelSpace;
    for (const [i, color] of [new Color(255, 255, 255), new Color(220, 40, 15)].entries()) {
      const hatch = new Hatch(); hatch.isSolid = true; hatch.pattern = HatchPattern.solid; hatch.color = color;
      const edge = new HatchBoundaryPathPolyline(); edge.isClosed = true;
      edge.vertices = [new XYZ(i * 20, 0), new XYZ(i * 20 + 10, 0), new XYZ(i * 20 + 10, 10), new XYZ(i * 20, 10)];
      hatch.paths.push(new HatchBoundaryPath([edge])); record.entities.add(hatch);
    }
    const text = new TextEntity('å'); text.height = 12; text.style = new TextStyle('Symbols');
    text.style.filename = 'wingding.ttf'; text.style.trueType = FontFlags.Bold;
    record.entities.add(text);
    const writer = new SvgXmlWriter(new ArrayBuffer(0), new SvgConfiguration()); writer.writeBlock(record);
    const svg = writer.getOutput();
    const ids = [...svg.matchAll(/<pattern[^>]*id="([^"]+)"/g)].map(match => match[1]);
    expect(ids).toHaveLength(0);
    expect(svg).toContain('rgb(255,255,255)'); expect(svg).toContain('rgb(220,40,15)');
    expect(svg).toContain('font-family="Wingdings"'); expect(svg).toContain('font-size="12px"'); expect(svg).toContain('font-weight="bold"');
  });
  it('projects reversed-normal arcs into world coordinates for rendering and bounds', () => {
    const record = BlockRecord.modelSpace;
    const arc = new Arc(new XYZ(-10, 20), 5, 0, Math.PI / 2); arc.normal = new XYZ(0, 0, -1);
    record.entities.add(arc);
    const writer = new SvgXmlWriter(new ArrayBuffer(0), new SvgConfiguration()); writer.writeBlock(record);
    expect(writer.getOutput()).toContain('matrix(-1,0,0,1,0,0)');
    expect(writer.getOutput()).toMatch(/viewBox="5 20 5 5"/);
    expect(arc.center.x).toBe(-10);
  });

  it('uses the short arc when angles cross zero and excludes invisible geometry from fit bounds', () => {
    const record = BlockRecord.modelSpace;
    record.entities.add(new Arc(new XYZ(), 5, 7 * Math.PI / 4, 0));
    const text = new MText(); text.value = ' '; text.insertPoint = new XYZ(-10000, -10000); record.entities.add(text);
    const hidden = new Line(new XYZ(-1000, -1000), new XYZ(-900, -900)); hidden.layer = new Layer('Off'); hidden.layer.isOn = false; record.entities.add(hidden);
    const writer = new SvgXmlWriter(new ArrayBuffer(0), new SvgConfiguration()); writer.writeBlock(record);
    expect(writer.getOutput()).toMatch(/A 5 5 0 0 1 5,0/);
    expect(writer.getOutput()).not.toContain('<line');
    expect(writer.getOutput()).not.toContain('<text');
    expect(writer.getOutput()).not.toContain('-10000');
  });

  it('projects tilted circles without changing their stored coordinates', () => {
    const record = BlockRecord.modelSpace;
    const circle = new Circle(new XYZ(1, 2, 3), 4); circle.normal = new XYZ(0, 1, 0); record.entities.add(circle);
    const writer = new SvgXmlWriter(new ArrayBuffer(0), new SvgConfiguration()); writer.writeBlock(record);
    expect(writer.getOutput()).toContain('matrix(-1,0,0,0,0,3)');
    expect(writer.getOutput()).not.toMatch(/NaN|Infinity/);
    expect(circle.center).toEqual(new XYZ(1, 2, 3));
  });

  it('adapts ACI 7 to the display background while preserving explicit true colors', () => {
    const record = BlockRecord.modelSpace;
    const adaptive = new Line(new XYZ(), new XYZ(10, 0)); adaptive.color = new Color(7); record.entities.add(adaptive);
    const explicit = new Line(new XYZ(0, 1), new XYZ(10, 1)); explicit.color = new Color(255, 255, 255); record.entities.add(explicit);
    for (const [background, expected] of [[new Color(255, 255, 255), 'rgb(0,0,0)'], [new Color(32, 32, 32), 'rgb(255,255,255)']] as const) {
      const config = new SvgConfiguration(); config.backgroundColor = background;
      const writer = new SvgXmlWriter(new ArrayBuffer(0), config); writer.writeBlock(record);
      const strokes = [...writer.getOutput().matchAll(/stroke="([^"]+)"/g)].map(match => match[1]);
      expect(strokes).toEqual([expected, 'rgb(255,255,255)']);
    }
  });
  it.each([LeaderPathType.StraightLineSegments, LeaderPathType.Spline])('renders leader paths and arrowheads for path type %s', pathType => {
    const record = BlockRecord.modelSpace;
    const leader = new Leader();
    leader.vertices = [new XYZ(1, 2), new XYZ(6, 8), new XYZ(12, 8)];
    leader.pathType = pathType; leader.arrowHeadEnabled = true; leader.color = Color.red;
    record.entities.add(leader);
    const writer = new SvgXmlWriter(new ArrayBuffer(0), new SvgConfiguration());
    const warnings: string[] = [];
    writer.onNotification = (_sender, event) => warnings.push(event.message);
    writer.writeBlock(record);
    expect(warnings).toEqual([]);
    expect(writer.getOutput()).toContain('<polyline');
    expect(writer.getOutput()).toContain('<polygon');
    expect(writer.getOutput()).toContain('rgb(255,0,0)');
    expect(writer.getOutput()).not.toMatch(/NaN|Infinity/);
  });
	it('WritesLayoutsWithSvgXmlWriter', () => {
		const record = BlockRecord.paperSpace;
		const layout = record.layout!;
		const line = new Line(new XYZ(0, 0, 0), new XYZ(10, 5, 0));
		const writer = new SvgXmlWriter(new Uint8Array(4096), new SvgConfiguration());

		record.entities.add(line);

		expect(() => writer.writeLayout(layout)).not.toThrow();
		expect(writer.getOutput()).toContain('<svg');
		expect(writer.getOutput()).toContain('<line');
		expect(writer.getOutput()).toContain('</svg>');
		expect(writer.getOutput()).not.toContain('</>');
	});

	it('WritesLayoutsWithSvgDocumentBuilder', () => {
		const record = BlockRecord.paperSpace;
		const layout = record.layout!;
		const line = new Line(new XYZ(1, 2, 0), new XYZ(6, 4, 0));
		const writer = new SvgDocumentBuilder(new Uint8Array(4096), null, new SvgConfiguration());

		record.entities.add(line);

		expect(() => writer.writeLayout(layout)).not.toThrow();
		expect(writer.getOutput()).toContain('<svg');
		expect(writer.getOutput()).toContain('<line');
	});
});
