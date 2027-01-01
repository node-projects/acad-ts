# ACadSharp fork microbenchmarks

Run from the repository root with Python 3, Git, an SDK supporting C# 14, the .NET 9 runtime and the CSUtilities submodule. Supply a bare mirror containing the two pinned commits. To make a fresh mirror in PowerShell, use an unused directory.

```powershell
$mirror = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
git init --bare $mirror
git --git-dir=$mirror fetch --no-tags https://github.com/Shreevable/ACadSharp.git 766920ecbb370b07b3111490e2c0f8a48e642a36
git --git-dir=$mirror fetch --no-tags https://github.com/smourier/ACadSharp.git 424e62cb18e81d41290e83a34849ad74881f6be5
python tools/fork-benchmark/run.py $mirror
```

The script compiles three temporary copies of the local library. Each candidate contains one patch. Review those patches before running. The harness disables tiered compilation, warms up four times, then reports medians of 15 iterations. Allocation counts include the output buffer and its copy. Each process runs both workloads. Compare the named workload with its baseline.

| Workload and patch | Baseline | Patched | Allocated bytes per run | Output check |
| --- | ---: | ---: | ---: | --- |
| [DXF group code caching and number formatting](https://github.com/Shreevable/ACadSharp/commit/766920ecbb370b07b3111490e2c0f8a48e642a36) | 14.698 ms | 7.478 ms | 4,549,984 → 4,077,808 | All 314,367 bytes identical |
| [Restrict spline evaluation to the active knot span](https://github.com/smourier/ACadSharp/commit/424e62cb18e81d41290e83a34849ad74881f6be5) | 1.748 ms | 0.069 ms | 40,200 → 40,200 | All 6,144 bytes identical |

These Windows .NET 9 Release measurements cover one write of `sample_AC1024_ascii.dxf` after reading it into memory and one cubic spline with 128 control points sampled at precision 256. File loading is outside the timed interval. The output comparison uses the final iteration, including all three coordinates of every spline vertex.

Both patches remain experimental. Check more cultures, numeric extremes and framework targets for the writer, plus rational and periodic splines, repeated knots and degenerate cases before adopting either change.
