import { expect, it } from 'vitest';
import { ACadVersion, CadDocument, CadDictionary, CadHeader, DwgHeaderReader, DwgHeaderWriter, DwgStreamReaderBase, PlotSettings } from '../../src/index.js';

it.each([ACadVersion.AC1015, ACadVersion.AC1032])('writes the page setup dictionary handle in %s', version => {
  const doc = new CadDocument(version);
  const dict = doc.rootDictionary!.getEntry<CadDictionary>(CadDictionary.acadPlotSettings)!;
  dict.add(new PlotSettings('Page'));
  const data = new Uint8Array(65536);
  const writer = new DwgHeaderWriter(data, doc, 'ascii');
  writer.write();
  const stream = DwgStreamReaderBase.getStreamHandler(version, data, 'ascii');
  const { objectPointers } = new DwgHeaderReader(version, stream, new CadHeader()).read(0);
  expect(dict.handle).toBeGreaterThan(0);
  expect(objectPointers.dictionary_plotsettings).toBe(dict.handle);
});
