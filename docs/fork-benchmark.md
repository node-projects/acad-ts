# DWG and DXF performance comparison

The [mscengsoft change](https://github.com/mscengsoft/acad-ts/commit/8ab9c6e44837ac2dee7b3757a50277cfd35ff588)
improved throughput on both drawings. Its parent and the fork read fewer model-space
entities than acad-ts on several inputs. The times below measure each build's
actual work, including those differences. They cannot establish an equivalent
speedup for importing the changes into current acad-ts.

## Median time per operation in milliseconds

| Sample | Build | Read DWG | Read ASCII DXF | Write DWG | Write ASCII DXF | Write binary DXF |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| AC1024 | Parent `c4ecf35b6` | 39.45 | 124.20 | 132.90 | 24.00 | 12.52 |
| AC1024 | Fork `8ab9c6e44` | 30.00 | 43.35 | 46.84 | 9.73 | 9.75 |
| AC1024 | acad-ts `31653df88` | 41.15 | 102.47 | 136.28 | 29.55 | 14.37 |
| AC1032 | Parent `c4ecf35b6` | 33.24 | 113.76 | 101.79 | 21.85 | 12.26 |
| AC1032 | Fork `8ab9c6e44` | 24.38 | 40.58 | 39.12 | 9.37 | 8.76 |
| AC1032 | acad-ts `31653df88` | 37.87 | 90.32 | 100.26 | 30.19 | 13.16 |

## What each reader returned

| Input | Parent | Fork | acad-ts | Difference in model space |
| --- | ---: | ---: | ---: | --- |
| AC1024 DWG | 163 | 163 | 163 | Same entity counts |
| AC1032 DWG | 160 | 160 | 163 | Both older builds lack two 3DSOLIDs and one REGION |
| Both ASCII DXFs, each | 161 | 162 | 163 | The fork recovered a POLYLINE. Both older builds lack one ACAD_TABLE |

These gaps predate the performance commit. Counts do not establish geometry
or metadata fidelity. The writer check verifies that the output buffer receives
data. It does not validate the drawing in a third-party application.

## Reproduction

The run used Node.js 24.19.0 and TypeScript 6.0.3 on Windows. The acad-ts
baseline is the master commit before the fork review. Compile each revision's
`src` separately with the same repository `tsconfig.json`, targeting ES2022
modules with declarations, maps and type checking disabled for this benchmark.
Set `"type": "module"` in each build's package.json. Run from the repository root
with the three compiled entry points in the order shown.

```sh
node --expose-gc tools/benchmark-fork.mjs AC1024 parent/dist/index.js fork/dist/index.js current/dist/index.js
node --expose-gc tools/benchmark-fork.mjs AC1032 parent/dist/index.js fork/dist/index.js current/dist/index.js
```

The [benchmark](../tools/benchmark-fork.mjs) rotates the starting build, warms
up each operation three times and measures 12 calls. It uses the repository
DWG and ASCII DXF sample pairs. Writers use documents from their own reader
and a reusable 16 MiB buffer. DWG receives an ArrayBuffer because the parent
can silently copy a Uint8Array target. File I/O, module loading, output buffer
allocation and explicit garbage collection are outside the timed operations.

The strongest candidates for isolated experiments are the DXF property lookup
and DWG compression changes. Test them independently against current readers
and writers with full entity and metadata comparisons before adopting them.
