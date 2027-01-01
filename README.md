# acad-ts and DotNetProjects.ACadSharp

[![CI](https://github.com/node-projects/acad-ts/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/node-projects/acad-ts/actions/workflows/ci.yml)
[![Publishing](https://github.com/node-projects/acad-ts/actions/workflows/release.yml/badge.svg)](https://github.com/node-projects/acad-ts/actions/workflows/release.yml)
[![Latest release](https://img.shields.io/github/v/release/node-projects/acad-ts)](https://github.com/node-projects/acad-ts/releases/latest)
[![MIT license](https://img.shields.io/github/license/node-projects/acad-ts)](https://github.com/node-projects/acad-ts/blob/master/LICENSE)
[![Sponsor on GitHub](https://img.shields.io/badge/Sponsor-GitHub-ea4aaa?logo=githubsponsors)](https://github.com/sponsors/jogibear9988)

Read, edit and write AutoCAD DWG and DXF files in TypeScript or .NET. Starting with
4.0.0, each [GitHub release](https://github.com/node-projects/acad-ts/releases)
ships both libraries at the same version.

## What this fork adds to ACadSharp

Compared with [upstream ACadSharp 3.8.101](https://github.com/DomCR/ACadSharp/tree/695516a7f097b4688add1011e8e017d461a85ac2),
[DotNetProjects.ACadSharp 4.2.0](https://www.nuget.org/packages/DotNetProjects.ACadSharp/4.2.0)
adds the following capabilities and fixes while keeping the `ACadSharp` namespaces.

| Area | What changes for you |
| --- | --- |
| Legacy export | Write R11/R12 (AC1009) DWG and DXF files and R13 (AC1012) DWG files. Older formats cannot represent every modern entity. |
| SVG export | Render LEADER entities, set the background for adaptive colors and use `SvgConfiguration.WriteObjectIds` to trace SVG elements back to CAD handles and block insertion paths. |
| Blocks and geometry | Explode inserts with nonzero block origins in the right place, move hatches without changing pattern spacing and avoid spurious bounds at the origin for periodic splines. |
| Dimensions and annotations | Measure ordinate dimensions in the drawing’s user coordinate system, respect the selected arc in angular dimensions and recover LEADER text box sizes from linked MTEXT. |
| DWG and DXF round trips | Write MINSERT array data only once and preserve details such as plot style dictionary entries, PDF clipping boundaries and raster image clipping mode. |

For browser and Node.js projects, **acad-ts** provides a TypeScript implementation.
We apply fixes to C# first, then port applicable changes and test the same cases
in TypeScript. See the [upstream issue and PR tracker](ACadSharp/README.md#upstream-fixes-in-this-fork)
for partial fixes and open gaps, and the [fork review](docs/acadsharp-fork-review.md)
for paired regression tests.

## Installation

### TypeScript

[![npm version](https://img.shields.io/npm/v/@node-projects/acad-ts?logo=npm)](https://www.npmjs.com/package/@node-projects/acad-ts)
[![npm downloads per month](https://img.shields.io/npm/dm/@node-projects/acad-ts)](https://www.npmjs.com/package/@node-projects/acad-ts)

```bash
npm install @node-projects/acad-ts
```

See the [TypeScript examples](#usage) and [API documentation](#documentation).

### .NET

[![NuGet version](https://img.shields.io/nuget/v/DotNetProjects.ACadSharp?logo=nuget)](https://www.nuget.org/packages/DotNetProjects.ACadSharp)
[![NuGet total downloads](https://img.shields.io/nuget/dt/DotNetProjects.ACadSharp)](https://www.nuget.org/packages/DotNetProjects.ACadSharp)

```bash
dotnet add package DotNetProjects.ACadSharp
```

When migrating from the original package, replace its package reference and
keep the `ACadSharp` namespaces. See the [C# examples](ACadSharp/src/ACadSharp.Examples)
and [.NET build instructions](ACadSharp/README.md#building).

## TypeScript features

- Read/Write DXF files (ASCII and binary)
- Read/Write DWG files
- Use UTF-8 for R2007+ DXF ASCII/binary strings and honor `$DWGCODEPAGE` for older DXF versions
- Extract and modify geometric entities (lines, arcs, circles, polylines, dimensions, etc.)
- Manage table entries (blocks, layers, line types, text styles, dimension styles)
- Read and write table cells and parametric surface definitions (extruded, lofted, revolved and swept)
- Convert CAD documents to SVG
- Full TypeScript type definitions

### Supported DWG/DXF versions

|        | DxfReader | DxfWriter | DwgReader | DwgWriter |
| ------ | :-------: | :-------: | :-------: | :-------: |
| AC1006 | — | — | :heavy_check_mark: | — |
| AC1009 | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: |
| AC1012 | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: |
| AC1014 | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: |
| AC1015 | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: |
| AC1018 | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: |
| AC1021 | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: |
| AC1024 | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: |
| AC1027 | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: |
| AC1032 | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: | :heavy_check_mark: |

R2007 (AC1021) DWG writing uses its native page container, CRC64 checksums and
Reed–Solomon protection. Eligible data pages use LZ77 compression with raw-page
fallback. See [DWG interoperability validation](docs/dwg-interoperability.md).

R11/R12 (AC1009) DXF writing supports ASCII and binary output, including legacy
polylines, meshes, blocks and extended data. Lightweight polylines are exported
as `POLYLINE`/`VERTEX` records and true colors are approximated with indexed
colors. Entities introduced after R12 (such as MTEXT, HATCH and 3DSOLID) are
omitted with a `NotImplemented` notification; they are not automatically exploded.
R13 (AC1012) DWG reading and writing use the R13 container. Newer custom classes
stored in old drawings still have the usual entity-specific limitations.
These additions are checked with strict reader tests and an optional independent
[ODA interoperability check](samples/legacy/README.md).

R10 and R11/R12 DWG reading uses the pre-R13 codec for lines, points, circles,
arcs, text, shapes, solids/traces, faces, blocks, attributes, dimensions, viewports,
polylines and meshes. It reads legacy table entries and header variables,
extended entity data, and overflow JUMP records. Upstream R10 and R12 sample
drawings are included as regression fixtures. R12 writing retains its existing
entity subset; native DIMENSION and VIEWPORT output remain unsupported.
Unsupported entity types are reported (or rejected with `failsafe = false`).
The version table describes file-format availability, not complete coverage of
every AutoCAD object or property.

Surface serialization preserves parameters, profile data and existing ACIS payloads;
changing parameters does not regenerate ACIS geometry. Generic, NURB and plane
surface DXF output preserves common modeler data and isolines; detailed parameter
serialization covers extruded, lofted, revolved and swept surfaces. See the [upstream audit](docs/acadsharp-upstream-sync.md)
for table and surface coverage and validation limits.

CAD SVG previews render solid hatches directly, without viewport-sized paint patterns. Pattern IDs are unique within each output, and text emits valid font-family, font-size, and weight attributes, including common Windows symbol-font filenames. DWG AC18+ writers serialize true-color channels in BGR byte order, and DXF readers decode standard `\U+XXXX` Unicode escapes.

Repeated explicit-color solid blocks share SVG definitions and use references, with insertion scale, rotation and base point retained. Their bounds are measured once per preview.

## Metadata-backed DXF mapping

The original C# ACadSharp implementation relies on reflection and attributes such as `DxfCodeValue`, `DxfCollectionCodeValue`, `CadSystemVariable`, `DxfName`, and `DxfSubClass` to build DXF maps and header-variable tables at runtime. TypeScript does not have the same runtime reflection model, so acad-ts now uses a checked-in metadata lookup table instead.

This metadata is what powers the rebuilt `CadHeader.GetHeaderMap()` / `SetValue()` path, `DxfMap` / `DxfClassMap` creation, DXF subclass lookup, and property conversions for dates, time spans, vectors, colors, reference types, and collection-coded values.

The metadata system has four parts:

- `src/Metadata/MetadataLookupTable.ts`: a small aggregator that preserves a stable runtime import path.
- `src/Metadata/LookupTables/*.ts`: the hand-maintained domain lookup tables for DXF names, subclass markers, property codes, collection codes, system variables, and reference semantics.
- `src/Metadata/MetadataStore.ts`: runtime lookup helpers that expose cloned metadata for maps, properties, and system variables.
- Runtime consumers such as `src/DxfMap.ts`, `src/DxfClassMap.ts`, `src/DxfPropertyBase.ts`, and `src/Header/CadHeader.ts`.

Why this exists:

- It restores the C# mapping behavior with an explicit TypeScript source of truth that lives in this repo.
- It avoids a build-time or maintenance dependency on the upstream C# source tree.
- It avoids shipping a decorator or reflection dependency just to emulate ACadSharp's attribute model.

How the lookup table is maintained:

1. The current lookup table was bootstrapped from the earlier generated metadata so the repo keeps the same runtime behavior without reintroducing the C# fetch step.
2. Ongoing changes should be made directly in the matching file under `src/Metadata/LookupTables/` when a newly ported type, DXF code, collection code, subclass marker, or system variable needs to be added or corrected.
3. `src/Metadata/MetadataLookupTable.ts` aggregates those domain files into one array so the runtime import path stays stable.
4. `src/Metadata/MetadataStore.ts` clones that table before exposing entries so runtime consumers do not mutate the source data.

The lookup table is committed. Normal builds and tests consume the checked-in metadata and do not require network access or any external source tree.

## Usage

### Reading a DWG file

```ts
import fs from 'fs';
import { DwgReader } from '@node-projects/acad-ts';

const buffer = fs.readFileSync('drawing.dwg');
const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);

const doc = DwgReader.readFromStream(arrayBuffer, (sender, e) => {
  console.log(e.message);
});

// Access entities in model space
for (const entity of doc.modelSpace.entities) {
  console.log(entity.constructor.name, entity.handle);
}
```

### Reading a DXF file

```ts
import fs from 'fs';
import { DxfReader } from '@node-projects/acad-ts';

const buffer = fs.readFileSync('drawing.dxf');
const data = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);

const doc = DxfReader.readFromStream(data, (sender, e) => {
  console.log(e.message);
});
```

DXF string decoding follows `$DWGCODEPAGE` for both ASCII and binary DXF. Pass the raw file bytes as `Uint8Array`; if you decode the file to a JavaScript string before handing it to the reader, the original code page information is already lost.

### Writing a DWG file

```ts
import fs from 'fs';
import { CadDocument, DwgWriter, ACadVersion, Line, XYZ } from '@node-projects/acad-ts';

const doc = new CadDocument();
doc.header.version = ACadVersion.AC1032;

const line = new Line();
line.startPoint = new XYZ(0, 0, 0);
line.endPoint = new XYZ(100, 100, 0);
doc.modelSpace.addEntity(line);

const output = DwgWriter.writeToBuffer(doc);
fs.writeFileSync('drawing.dwg', output);
```

### Writing a DXF file

```ts
import { CadDocument, DxfWriter } from '@node-projects/acad-ts';

const doc = new CadDocument();
doc.header.codePage = 'ANSI_1252';
// ... add entities ...

const output = new Uint8Array(1024 * 1024);
const writer = new DxfWriter(output, doc);
writer.write();
```

`doc.header.codePage` controls the legacy encoding used for DWG/DXF text data. For exact non-UTF-8 ASCII DXF bytes, prefer a `Uint8Array` target. If you send ASCII DXF to a string-based text sink, that sink's own encoding policy still determines the final bytes.

### Exporting to SVG

```ts
import { SvgWriter } from '@node-projects/acad-ts';

const output = new Uint8Array(1024 * 1024);
const svgWriter = new SvgWriter(output, doc);
svgWriter.write();
```

### Working with entities

```ts
import { CadDocument, Layer, Line, Circle, XYZ, Color } from '@node-projects/acad-ts';

const doc = new CadDocument();

// Create a layer
const layer = new Layer();
layer.name = 'MyLayer';
layer.color = Color.fromColorIndex(1); // Red
doc.layers.add(layer);

// Add a line
const line = new Line();
line.startPoint = new XYZ(0, 0, 0);
line.endPoint = new XYZ(10, 5, 0);
line.layer = layer;
doc.modelSpace.addEntity(line);

// Add a circle
const circle = new Circle();
circle.center = new XYZ(5, 5, 0);
circle.radius = 3;
doc.modelSpace.addEntity(circle);
```

## Building from source

```bash
npm install
npm run build
```

The compiled output will be in the `dist/` directory.

## Running tests

```bash
npm test
```

The focused metadata regression coverage lives in `tests/MetadataMappings.test.ts`. It verifies lookup-table collection codes, reference-type handling, `CadHeader` variable application, and metadata-backed `DxfMap` / `DxfClassMap` creation.

## Documentation

See the [docs](./docs/) folder for detailed documentation on specific topics:

- [CadDocument](./docs/CadDocumentDocs.md) - Document structure and collections
- [CadObject](./docs/CadObjectDocs.md) - Base object properties
- [Entities](./docs/EntityDocs.md) - Working with geometric entities
- [Tables](./docs/TableEntryDocs.md) - Table entries (layers, line types, styles)
- [Block Records](./docs/BlockRecordDocs.md) - Blocks and block records
- [Inserts](./docs/InsertDocs.md) - Block insertions
- [Dimensions](./docs/Dimensions.md) - Dimension entities
- [Non-Graphical Objects](./docs/NonGraphicalObjectDocs.md) - Layouts, dictionaries, etc.
- [Reading files](./docs/CadReaderDocs.md) - Reader configuration and usage
- [Writing files](./docs/CadWriterDocs.md) - Writer configuration and usage

## Upstream synchronization

We forked [ACadSharp](https://github.com/DomCR/ACadSharp) because our application
needed a number of fixes we had submitted upstream that hadn't been merged.
Maintaining [DotNetProjects.ACadSharp](ACadSharp) lets us ship those fixes with acad-ts.

We preserve the upstream Git history and [sync the C# fork first](memory/README.md),
then port applicable fixes to TypeScript. See the [upstream PRs and issues addressed
in the fork](ACadSharp/README.md#upstream-fixes-in-this-fork).

- Original port baseline [30109949](https://github.com/DomCR/ACadSharp/commit/3010994939c1bc21df0c9e2931e9baee4564815a)
- Last compared upstream commit [695516a7](https://github.com/DomCR/ACadSharp/commit/695516a7f097b4688add1011e8e017d461a85ac2)
- [Commit-by-commit audit](docs/acadsharp-upstream-sync.md)

## Publishing a release

Publish a GitHub release with a new SemVer tag such as `v4.1.0` or `4.1.0` without
build metadata. The [workflow](.github/workflows/release.yml) tests and packages
both libraries at that version, attaches the `.tgz` and `.nupkg` to the release,
then publishes them to npm and NuGet.org in independent jobs. If one upload fails,
rerun only the failed jobs. Draft releases do not trigger publication.

Stable versions use npm's `latest` tag. Use a suffix such as `v4.1.0-beta.1` for
prereleases so NuGet treats the package as a preview and npm uses `next`.

Both registries use GitHub Actions OIDC. The NuGet
[trusted publishing policy](https://learn.microsoft.com/nuget/nuget-org/trusted-publishing)
`ACadSharp` allows `node-projects/acad-ts` to publish the first and subsequent
versions of `DotNetProjects.ACadSharp` only. It trusts `release.yml` with no
GitHub environment. The NuGet package owner and workflow login are both
`jogibear9988`. No long-lived API key is required.

The npm [trusted publisher](https://docs.npmjs.com/trusted-publishers/) for
`@node-projects/acad-ts` uses the same repository and workflow with no environment.

## Support development

You can support development of acad-ts and DotNetProjects.ACadSharp through
[GitHub Sponsors](https://github.com/sponsors/jogibear9988) or
[Patreon](https://www.patreon.com/jogibear9988).

## License

Both [acad-ts](LICENSE) and [ACadSharp](ACadSharp/LICENSE) use the MIT license.
