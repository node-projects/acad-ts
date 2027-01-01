# ACadSharp fork review

The scan covered 269 accessible forks and 1,694 branches, including nested forks. GitHub returned 404 for two additional listings, `hiruniramanayaka1/ACadSharp` and `wenshinlee/ACadSharp`. The comparison used [upstream 695516a7](https://github.com/DomCR/ACadSharp/commit/695516a7f097b4688add1011e8e017d461a85ac2) and local commit `6d53d7185`.

After excluding shared history and merge commits, 1,074 candidate commits touching library code yielded 872 distinct patches. Automated screening checked patch identity, subjects and overlap with local source. The manual review focused on reproducible data loss and geometry differences. The count includes unrelated features and changes already implemented locally.

## Verified changes

Each row has separate C# and TypeScript commits. The [C# tests](../ACadSharp/src/ACadSharp.Tests/IO/CadFidelityTests.cs) and [TypeScript tests](../tests/IO/CadFidelity.test.ts) exercise the same cases. A test-only entry means the TypeScript implementation passed before any change.

| Fork lead | Behavior verified | TypeScript |
| --- | --- | --- |
| [DJGosnell](https://github.com/DJGosnell/ACadSharp/commit/01e87112d7983b111c7ef0710540659c2f93e4be) | Preserve full days and milliseconds within the day in DWG timers | Fixed |
| [DJGosnell](https://github.com/DJGosnell/ACadSharp/commit/b4ddfbaa2fc408ca5f2ff4c3d16bfa4c9d448bdf) | Separate dimension line suppression from extension line flags | Test only |
| [DJGosnell](https://github.com/DJGosnell/ACadSharp/commit/370091be5cf74921707265814bb74886bcb2b9dd) | Clone gradient stops independently and retain the original stops | Test only |
| [rymwf](https://github.com/rymwf/ACadSharp/commit/45bfcd555fa8003ca08d0a394d6c824a23e0677a) | Transform the alignment point of justified text | Fixed |
| [rymwf](https://github.com/rymwf/ACadSharp/commit/18793eb9171a9e2957e18d941d82befc36811ca2) | Sample a full ellipse once with a normalized plane normal | Fixed |
| [rymwf](https://github.com/rymwf/ACadSharp/commit/82713b83c65f3bfe9e2ee1d8cba9018e805127f5) | Read hatch island style from group 75 | Fixed |
| [irmak-o](https://github.com/irmak-o/ACadSharp/commit/1e12e841efbe7128ae0032bd981054ddccdb1ca1) | Distinguish hatch elevation from seed points | Test only |
| [irmak-o](https://github.com/irmak-o/ACadSharp/commit/1e12e841efbe7128ae0032bd981054ddccdb1ca1) | Prefer plain group 421 RGB over the indexed fallback | Test only |
| [rymwf](https://github.com/rymwf/ACadSharp/commit/348e978c0ac1e40de020f0e142c9dc0509c91052) | Recognize PDFREFERENCE underlays | Fixed |
| [rymwf](https://github.com/rymwf/ACadSharp/commit/75ee6a8da89b882c0bda9849bdd0347b25433cd5) | Preserve repeated PDF underlay clip vertices | Fixed |
| [Shreevable](https://github.com/Shreevable/ACadSharp/commit/d7809e9bf222cf2a10ed1c701a7bf027444c0ded) | Preserve VPORT angles, circle zoom and render mode | Fixed |
| [arielelkin](https://github.com/arielelkin/ACadSharp/commit/b3992e5986c1094ee8ae1a49b5bc096e3bc729ed) | Keep named dictionary entries alongside the default | Test only |
| [DJGosnell](https://github.com/DJGosnell/ACadSharp/commit/b6955949d6b82e9e0baf15004c64db6c384978ed) | Write each array spacing once in the AC1015 MINSERT bitstream | Test only |
| Local follow-up to group 421 | Distinguish packed indexed color from signed packed RGB | Fixed |
| [irmak-o](https://github.com/irmak-o/ACadSharp/commit/e49b10859b22450b88299ff302c07750181e46f6) | Keep a layer accessible after changing only its name casing | Fixed |
| [rymwf](https://github.com/rymwf/ACadSharp/commit/9788b6cedbb17a3f24fd298d4e9030d4831854ec) | Preserve inside clipping on DXF images from AC1024 | Fixed |

## Other findings

The [polyline patch](https://github.com/tianxin8206/ACadSharp/commit/ac0e1416d64d238f80b07611ac7dd7c089dd515d) would duplicate thickness and width fields already emitted by our writers. The [MULTILEADER rotation](https://github.com/tianxin8206/ACadSharp/commit/d7cc3f7d4c00ba0a130638307ca28629c0ca5f0f) and [MTEXT transparency](https://github.com/smourier/ACadSharp/commit/6f4f0bc0b0a0d8af9e4efbe1cdd59a2d40eabbf0) proposals need independent files with known values. A round trip through two implementations sharing a unit or encoding assumption can hide the problem. The [map cache race](https://github.com/rymwf/ACadSharp/commit/7bb12538379bc77ef8516d112969735cd0cd9618) still needs a controlled concurrent reproduction.

See the [isolated performance measurements](../tools/fork-benchmark/README.md) for the DXF and spline candidates.
