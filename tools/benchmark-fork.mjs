// Compare compiled builds without importing their package scripts.
// node --expose-gc tools/benchmark-fork.mjs AC1024 path/to/base/dist/index.js path/to/fork/dist/index.js path/to/current/dist/index.js
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';

const [version, ...entries] = process.argv.slice(2);
if (!global.gc || !entries.length || !/^AC10\d\d$/.test(version)) throw new Error('Provide --expose-gc, sample version and compiled library paths');
const sample = suffix => Uint8Array.from(readFileSync(new URL('../samples/sample_' + version + suffix, import.meta.url)));
const dwg = sample('.dwg').buffer;
const dxf = sample('_ascii.dxf');
const builds = [];
for (const path of entries) {
  const { DwgReader, DxfReader, DwgWriter, DxfWriter } = await import(pathToFileURL(path));
  const readDwg = () => DwgReader.readFromStream(dwg);
  const readDxf = () => DxfReader.readFromStream(dxf);
  const drawing = readDwg(), exchange = readDxf();
  const buffer = new Uint8Array(16 * 1024 * 1024);
  const operations = {
    readDwg, readDxf,
    writeDwg: () => DwgWriter.writeToStream(buffer.buffer, drawing),
    writeDxf: () => DxfWriter.writeToStream(buffer, exchange, false),
    writeBinaryDxf: () => DxfWriter.writeToStream(buffer, exchange, true),
  };
  console.log(version, path, 'model entities (DWG, DXF)', [...drawing.entities].length, [...exchange.entities].length);
  for (const [name, run] of Object.entries(operations)) {
    if (!name.startsWith('write')) continue;
    buffer.fill(0);
    run();
    if (!buffer.subarray(0, 64).some(Boolean)) throw new Error(name + ' produced no output');
  }
  builds.push({ operations, results: {} });
}

// Rotate the first build each round. Keep input, allocation and GC outside timed calls.
for (let round = 0; round < 15; round++) {
  for (const name of Object.keys(builds[0].operations)) {
    for (let i = 0; i < builds.length; i++) {
      const build = builds[(i + round) % builds.length];
      global.gc();
      const start = performance.now();
      build.operations[name]();
      const elapsed = performance.now() - start;
      if (round >= 3) (build.results[name] ??= []).push(elapsed);
    }
  }
}
for (const [index, build] of builds.entries()) {
  const medians = {};
  for (const [name, times] of Object.entries(build.results)) {
    times.sort((a, b) => a - b);
    medians[name] = Number(((times[5] + times[6]) / 2).toFixed(2));
  }
  console.log(entries[index], 'median ms', JSON.stringify(medians));
}
