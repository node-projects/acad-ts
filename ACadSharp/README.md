# DotNetProjects.ACadSharp

We forked [ACadSharp](https://github.com/DomCR/ACadSharp) because our application
depended on many fixes we had submitted upstream that hadn't been merged.
We publish this .NET package alongside [acad-ts](https://github.com/node-projects/acad-ts)
so we can ship those fixes and keep both libraries in sync.

```sh
dotnet add package DotNetProjects.ACadSharp
```

The assembly and namespaces remain `ACadSharp`. Remove any direct reference to
the original package before installing this fork.

Check the [upstream documentation](https://domcr.github.io/ACadSharp/index.html) for specific information about the library.

## Upstream fixes in this fork

This snapshot covers all **76 open pull requests** and **77 open issues** in
[DomCR/ACadSharp](https://github.com/DomCR/ACadSharp) on 2027-01-01. Status describes
the C# source in this fork. GitHub may still show an item as open after we fix it,
and a local change may be newer than the latest NuGet release.

**Merged** means we incorporated the PR. **Fixed** means this fork covers the
reported behavior, including equivalent fixes and cases that already worked.
**Partial** identifies the scope we cover. **Not merged** and **Open** identify
outstanding work or missing verification. **Question** marks usage or specification
discussions. Each table is sorted by descending GitHub number.

See the [upstream review and regression tests](https://github.com/node-projects/acad-ts/blob/master/docs/acadsharp-upstream-sync.md#open-pr-and-issue-review-2027-01-01)
and the [fork review](https://github.com/node-projects/acad-ts/blob/master/docs/acadsharp-fork-review.md)
for implementation details.

<details>
<summary><strong>Pull requests (76)</strong> &mdash; 1 merged, 18 fixed, 55 not merged, 2 partial</summary>

| PR | Topic | Fork status | What changed or why it remains open |
| --- | --- | --- | --- |
| [#1557](https://github.com/DomCR/ACadSharp/pull/1557) | Default dictionaries | Fixed | Named entries survive alongside the default, including the structure used by plot styles. |
| [#1549](https://github.com/DomCR/ACadSharp/pull/1549) | Tianzheng import | Not merged | The first import overlaps [#1337](https://github.com/DomCR/ACadSharp/pull/1337) and [#1310](https://github.com/DomCR/ACadSharp/pull/1310). Class coverage needs comparison on native drawings. |
| [#1543](https://github.com/DomCR/ACadSharp/pull/1543) | Unresolved DXF owners | Not merged | Falling back to model space could move block or paper-space entities. Ownership needs a test for each case. |
| [#1541](https://github.com/DomCR/ACadSharp/pull/1541) | Missing layout owner | Not merged | Empty viewport handling prevents a crash but does not disambiguate the two group 330 references. |
| [#1538](https://github.com/DomCR/ACadSharp/pull/1538) | Nearest ACI color | Not merged | Correcting palette entries did not verify nearest-color selection or off-layer behavior. |
| [#1529](https://github.com/DomCR/ACadSharp/pull/1529) | SAT and SAB access | Not merged | The upstream maintainer is developing the API. Payload preservation alone does not establish its conversion contract. |
| [#1526](https://github.com/DomCR/ACadSharp/pull/1526) | Missing DXF code page | Not merged | A Windows-1252 fallback can corrupt files in other encodings. An override and non-Western examples need testing. |
| [#1498](https://github.com/DomCR/ACadSharp/pull/1498) | Hatch spline conversion | Partial | [#1423](https://github.com/DomCR/ACadSharp/pull/1423) handles weights. The conversion still forces an open boundary edge to be closed. |
| [#1487](https://github.com/DomCR/ACadSharp/pull/1487) | Arc length formatting | Fixed | Arc lengths use the drawing’s linear scale, units and decimal separator. |
| [#1486](https://github.com/DomCR/ACadSharp/pull/1486) | Two-line dimensions | Not merged | Arc-point conversion needs a tilted-plane measurement with a known angle. |
| [#1485](https://github.com/DomCR/ACadSharp/pull/1485) | Linear dimension geometry | Not merged | Both projected endpoints need checks against independently generated dimension graphics. |
| [#1484](https://github.com/DomCR/ACadSharp/pull/1484) | Aligned dimensions | Not merged | The rebuilt extension lines and arrows need comparison at both ends. |
| [#1483](https://github.com/DomCR/ACadSharp/pull/1483) | Ordinate measurements | Fixed | Measurements follow the UCS axes on rotated and tilted planes. |
| [#1480](https://github.com/DomCR/ACadSharp/pull/1480) | Page setup dictionary | Fixed | The DWG header includes the page setup dictionary handle. |
| [#1479](https://github.com/DomCR/ACadSharp/pull/1479) | Paper image origin | Fixed | Layouts and page setups preserve the origin across DWG and DXF. |
| [#1478](https://github.com/DomCR/ACadSharp/pull/1478) | Arc dimension sweep | Fixed | The extrusion normal determines the sweep direction. |
| [#1476](https://github.com/DomCR/ACadSharp/pull/1476) | Null XRECORD IDs | Not merged | A fixture must distinguish an explicit null ID from an absent entry. |
| [#1473](https://github.com/DomCR/ACadSharp/pull/1473) | Three-point angular dimensions | Fixed | The arc point selects the measured angle, including reflex angles. |
| [#1472](https://github.com/DomCR/ACadSharp/pull/1472) | Linetype overflow | Not merged | The behavior at the encoded byte limit needs tests with multibyte text. |
| [#1471](https://github.com/DomCR/ACadSharp/pull/1471) | Dynamic MTEXT columns | Fixed | Auto-height columns retain their count when individual heights are omitted. |
| [#1470](https://github.com/DomCR/ACadSharp/pull/1470) | Linetype decoding | Not merged | DXF encoding tests do not cover the version-specific DWG linetype text buffer. |
| [#1468](https://github.com/DomCR/ACadSharp/pull/1468) | Dimension fit flags | Fixed | DWG R2000 and later preserve DIMATFIT independently of DIMFIT. |
| [#1465](https://github.com/DomCR/ACadSharp/pull/1465) | MULTILEADER rotation | Not merged | A reference DXF with a known nonzero angle is needed to confirm radians. |
| [#1459](https://github.com/DomCR/ACadSharp/pull/1459) | Dimension units | Fixed | Diameter and ordinate dimensions retain linear units when extra flags are set. |
| [#1458](https://github.com/DomCR/ACadSharp/pull/1458) | Polyline widths | Fixed | The existing writer passed the regression. Applying the patch would duplicate groups 39, 40 and 41. |
| [#1452](https://github.com/DomCR/ACadSharp/pull/1452) | Unknown DWG objects | Not merged | Copying opaque data can leave stale handles after renumbering or version changes. |
| [#1443](https://github.com/DomCR/ACadSharp/pull/1443) | Tianzheng annotations | Not merged | This draft depends on the underlying class import and needs multi-viewport examples. |
| [#1423](https://github.com/DomCR/ACadSharp/pull/1423) | Hatch spline weights | Fixed | Only rational edges use the control point weights. |
| [#1412](https://github.com/DomCR/ACadSharp/pull/1412) | Text style xref | Fixed | Local DWG text styles use a null external reference handle. |
| [#1411](https://github.com/DomCR/ACadSharp/pull/1411) | Book color output | Not merged | The RGB payload and following handle positions need independent DWG verification. |
| [#1410](https://github.com/DomCR/ACadSharp/pull/1410) | R12 INSERT attributes | Not merged | The association of ATTRIB and SEQEND without subclass markers needs a dedicated test. |
| [#1409](https://github.com/DomCR/ACadSharp/pull/1409) | Book color input | Not merged | Resolving the book entry and choosing the fallback color need tests for missing entries. |
| [#1408](https://github.com/DomCR/ACadSharp/pull/1408) | Scientific units | Fixed | The fork already honors the decimal separator specified by the dimension style. |
| [#1407](https://github.com/DomCR/ACadSharp/pull/1407) | SHAPE styles | Fixed | DWG export preserves the link between a SHAPE and its shape-file style. |
| [#1406](https://github.com/DomCR/ACadSharp/pull/1406) | Hatch pattern offsets | Fixed | Translating a hatch preserves its pattern spacing. |
| [#1405](https://github.com/DomCR/ACadSharp/pull/1405) | MTEXT columns | Not merged | The DXF parser still treats group 50 as rotation. The DWG column fix covers a different field. |
| [#1353](https://github.com/DomCR/ACadSharp/pull/1353) | INSERT base point | Fixed | Block explosion applies the base point before scaling and rotation. |
| [#1351](https://github.com/DomCR/ACadSharp/pull/1351) | Orphan and nested FIELDs | Not merged | Skipping a null owner would not prove that the complete field hierarchy survives export. |
| [#1350](https://github.com/DomCR/ACadSharp/pull/1350) | ACIS preservation | Not merged | The sync audit covers a TypeScript port. Full C# parity across SAT, SAB and ASM is unverified. |
| [#1337](https://github.com/DomCR/ACadSharp/pull/1337) | Tangent entities | Not merged | The maintainer’s implementation overlaps other Tianzheng imports. Native class coverage remains unverified. |
| [#1320](https://github.com/DomCR/ACadSharp/pull/1320) | Untyped VERTEX | Not merged | Inferring the subtype from its parent needs separate 2D, 3D and mesh tests. |
| [#1319](https://github.com/DomCR/ACadSharp/pull/1319) | Long DXF sequences | Not merged | Iterative parsing needs checks that the first group after each run remains available. |
| [#1316](https://github.com/DomCR/ACadSharp/pull/1316) | Legacy export and serialization | Merged | Incorporated DWG and DXF export, serialization and SVG changes. |
| [#1314](https://github.com/DomCR/ACadSharp/pull/1314) | Encoding name lookup | Not merged | The current code still uses culture-sensitive casing. A Turkish-locale regression is outstanding. |
| [#1312](https://github.com/DomCR/ACadSharp/pull/1312) | Annotative text | Not merged | Multiple scales and their ownership links need DWG and DXF reference files. |
| [#1310](https://github.com/DomCR/ACadSharp/pull/1310) | Tianzheng classes | Not merged | The class mappings overlap [#1337](https://github.com/DomCR/ACadSharp/pull/1337) and [#1549](https://github.com/DomCR/ACadSharp/pull/1549) and need a common sample set. |
| [#1309](https://github.com/DomCR/ACadSharp/pull/1309) | FIELD cloning | Not merged | Nested values need mutation tests to distinguish shared references from owned children. |
| [#1308](https://github.com/DomCR/ACadSharp/pull/1308) | Subentity IDs | Not merged | Changing public enum values needs existing face and edge references checked in both formats. |
| [#1301](https://github.com/DomCR/ACadSharp/pull/1301) | FIELD references | Not merged | Object-valued fields and nested DXF children need a shared ownership test with [#1351](https://github.com/DomCR/ACadSharp/pull/1351). |
| [#1293](https://github.com/DomCR/ACadSharp/pull/1293) | Transparency methods | Not merged | ByLayer, ByBlock and explicit alpha values need independent encoded examples. |
| [#1292](https://github.com/DomCR/ACadSharp/pull/1292) | DIMASSOC | Not merged | The proposal combines associativity, ownership and cloning. Each needs a separate regression. |
| [#1291](https://github.com/DomCR/ACadSharp/pull/1291) | Empty FIELD values | Not merged | Missing format strings and explicit empty values need separate DWG fixtures. |
| [#1289](https://github.com/DomCR/ACadSharp/pull/1289) | LEADER annotation links | Not merged | The reader recovers text dimensions, but the writer still needs handle checks in both formats. |
| [#1288](https://github.com/DomCR/ACadSharp/pull/1288) | Repeated hatch boundaries | Not merged | A repeated reference must survive without duplicate ownership or reactor entries. |
| [#1285](https://github.com/DomCR/ACadSharp/pull/1285) | RTEXT | Not merged | The unknown-entity path needs a real RTEXT payload and a check of the next object boundary. |
| [#1284](https://github.com/DomCR/ACadSharp/pull/1284) | DWG style and view handles | Not merged | The changes span several ownership relationships that need independent handle checks. |
| [#1272](https://github.com/DomCR/ACadSharp/pull/1272) | Dimension contexts | Not merged | A drawing with multiple annotation scales is needed to verify context selection. |
| [#1260](https://github.com/DomCR/ACadSharp/pull/1260) | Additional encodings | Partial | Tests cover four multibyte encodings. AutoCAD acceptance of the Korean header name remains unverified. |
| [#1251](https://github.com/DomCR/ACadSharp/pull/1251) | DIMSTYLE defaults | Not merged | Missing codes need tests distinct from explicit zeroes and per-style overrides. |
| [#1238](https://github.com/DomCR/ACadSharp/pull/1238) | Xref table names | Not merged | Relaxing validation needs separate examples for dependent names and invalid local names. |
| [#1230](https://github.com/DomCR/ACadSharp/pull/1230) | Spatial filters | Not merged | Rotation and translation need a paired DWG and DXF fixture to establish matrix order. |
| [#1228](https://github.com/DomCR/ACadSharp/pull/1228) | OCS bounds | Not merged | Different entities store points in different spaces. Each needs a tilted-plane bounds test. |
| [#1226](https://github.com/DomCR/ACadSharp/pull/1226) | Clipped INSERT bounds | Not merged | Inverted and transformed clipping boundaries need checks alongside ordinary clipping. |
| [#1225](https://github.com/DomCR/ACadSharp/pull/1225) | Periodic spline bounds | Fixed | Sampling the correct domain prevents bounds from extending to the origin unnecessarily. |
| [#1223](https://github.com/DomCR/ACadSharp/pull/1223) | Radial dimension bounds | Not merged | Extents need verification with displaced labels and leaders. |
| [#1218](https://github.com/DomCR/ACadSharp/pull/1218) | Legacy table conversion | Not merged | Reading the block reference does not establish a valid modern table rewrite. |
| [#1216](https://github.com/DomCR/ACadSharp/pull/1216) | LEADER hooks | Not merged | The proposed rule conflicts with the existing sloped-leader fixture. An independently saved DXF is needed. |
| [#1214](https://github.com/DomCR/ACadSharp/pull/1214) | Block action references | Not merged | Non-entity dependencies need a dynamic-block fixture that verifies every referenced object. |
| [#1204](https://github.com/DomCR/ACadSharp/pull/1204) | Mechanical BOM | Not merged | Native Mechanical samples are needed to verify item and assembly links. |
| [#1158](https://github.com/DomCR/ACadSharp/pull/1158) | Reserved block records | Not merged | Repair behavior must preserve ownership when model or paper space is duplicated or missing. |
| [#1111](https://github.com/DomCR/ACadSharp/pull/1111) | Rotated INSERT bounds | Not merged | The base-point fix does not establish tight extents for rotated nested blocks. |
| [#1085](https://github.com/DomCR/ACadSharp/pull/1085) | DXF table cells | Not merged | Existing structure output needs independent checks for values, merged ranges and regeneration. |
| [#1008](https://github.com/DomCR/ACadSharp/pull/1008) | Nonuniform hatch scaling | Not merged | Scaled curved edges and their pattern transforms need comparison with reference geometry. |
| [#1007](https://github.com/DomCR/ACadSharp/pull/1007) | Mirrored lightweight polylines | Not merged | Bulge signs and normals need testing with both straight and curved segments. |
| [#788](https://github.com/DomCR/ACadSharp/pull/788) | SHX and SHP geometry | Not merged | The maintainer’s shape reader is separate from the verified SHAPE style handle fix. |
| [#283](https://github.com/DomCR/ACadSharp/pull/283) | Asynchronous reading | Not merged | The upstream proposal covers DWG while DXF support remains incomplete. |

</details>

<details>
<summary><strong>Issues (77)</strong> &mdash; 11 fixed, 53 open, 8 questions, 5 partial</summary>

| Issue | Topic | Fork status | What changed or why it remains open |
| --- | --- | --- | --- |
| [#1558](https://github.com/DomCR/ACadSharp/issues/1558) | Layout coordinate systems | Open | The insertion base, UCS origin and two UCS handles need distinct reference values to detect swaps. |
| [#1556](https://github.com/DomCR/ACadSharp/issues/1556) | DXF mesh allocation | Open | The face count needs validation against remaining input before allocation. No bounded regression is recorded. |
| [#1547](https://github.com/DomCR/ACadSharp/issues/1547) | First layout viewport | Open | Handling a missing layout block does not identify a missing overall viewport within a valid block. |
| [#1546](https://github.com/DomCR/ACadSharp/issues/1546) | INSERT XData order | Open | Group 66 and attribute ordering need a raw DXF check with XData present. |
| [#1545](https://github.com/DomCR/ACadSharp/issues/1545) | Duplicate MINSERT data | Fixed | Each array spacing now occurs once in the uncompressed AC1015 bitstream. |
| [#1544](https://github.com/DomCR/ACadSharp/issues/1544) | Plot style dictionary | Fixed | The reader retains named entries alongside the default entry. See [#1557](https://github.com/DomCR/ACadSharp/pull/1557). |
| [#1536](https://github.com/DomCR/ACadSharp/issues/1536) | Black layers and ACI | Open | Five palette entries were corrected. The nearest-index calculation and off-state regression remain open. |
| [#1535](https://github.com/DomCR/ACadSharp/issues/1535) | R13 and R14 DXF | Open | Legacy export is available, but independent acceptance of version-specific records is unverified. |
| [#1528](https://github.com/DomCR/ACadSharp/issues/1528) | Ownerless LAYOUT | Open | The missing-block guard prevents a crash without restoring the associated block. See [#1541](https://github.com/DomCR/ACadSharp/pull/1541). |
| [#1527](https://github.com/DomCR/ACadSharp/issues/1527) | Periodic spline bounds | Fixed | The corrected parameter domain excludes the spurious origin. See [#1225](https://github.com/DomCR/ACadSharp/pull/1225). |
| [#1508](https://github.com/DomCR/ACadSharp/issues/1508) | Legacy DXF entities | Open | Arc centers, MINSERT counts and attribute ownership need separate marker-free fixtures. |
| [#1457](https://github.com/DomCR/ACadSharp/issues/1457) | Unresolved owner | Open | A safe fallback must preserve block and layout membership. See [#1543](https://github.com/DomCR/ACadSharp/pull/1543). |
| [#1455](https://github.com/DomCR/ACadSharp/issues/1455) | Reflected geometry | Open | Changes to the normal need matching coordinate conversion for circles, arcs and text. |
| [#1454](https://github.com/DomCR/ACadSharp/issues/1454) | Rotated INSERT translation | Open | The base-point fix does not cover scale signs during nested transform decomposition. |
| [#1438](https://github.com/DomCR/ACadSharp/issues/1438) | Table handles | Partial | The fork resolves block and field references. Style overrides and attribute links still need checks across versions. |
| [#1437](https://github.com/DomCR/ACadSharp/issues/1437) | MLEADERSTYLE flags | Fixed | DWG reads and writes the annotative and property override flags in the correct order. |
| [#1436](https://github.com/DomCR/ACadSharp/issues/1436) | VIEW and VPORT flags | Open | DXF angle fixes do not verify the DWG view-mode bit or named and base UCS handles. |
| [#1434](https://github.com/DomCR/ACadSharp/issues/1434) | DWG dimension header | Partial | DIMSD1 and DIMSD2 are independent of DIMSE1 and DIMSE2. Other flags and DIMLDRBLK need separate checks. |
| [#1433](https://github.com/DomCR/ACadSharp/issues/1433) | Concurrent DXF reads | Open | The cache-clear race needs a repeatable concurrent test that distinguishes it from parsing failures. |
| [#1420](https://github.com/DomCR/ACadSharp/issues/1420) | LEADER annotation export | Open | The text box fix concerns reading. Export of the DWG handle and DXF group 340 remains unverified. |
| [#1416](https://github.com/DomCR/ACadSharp/issues/1416) | Entity rotation | Partial | Justified text alignment points now transform. Ellipse normals, text angles and MTEXT direction need separate tests. |
| [#1413](https://github.com/DomCR/ACadSharp/issues/1413) | Missing DXF encoding | Open | Files without a code page need a fallback policy that also handles non-Western text. See [#1526](https://github.com/DomCR/ACadSharp/pull/1526). |
| [#1401](https://github.com/DomCR/ACadSharp/issues/1401) | Text style xref | Fixed | Local styles write a null hard pointer in DWG. See [#1412](https://github.com/DomCR/ACadSharp/pull/1412). |
| [#1400](https://github.com/DomCR/ACadSharp/issues/1400) | TILEMODELIGHTSYNCH | Fixed | The DWG header preserves numeric 0 and 1. |
| [#1397](https://github.com/DomCR/ACadSharp/issues/1397) | Unencodable DXF text | Open | Multibyte tests cover representable text. Escaping characters outside the code page remains unverified. |
| [#1396](https://github.com/DomCR/ACadSharp/issues/1396) | MTEXT group 50 | Open | Column heights and rotation share a group code. The DXF parser still needs to distinguish their contexts. |
| [#1394](https://github.com/DomCR/ACadSharp/issues/1394) | SHAPE styles | Fixed | DWG output preserves the shape-file style reference. See [#1407](https://github.com/DomCR/ACadSharp/pull/1407). |
| [#1393](https://github.com/DomCR/ACadSharp/issues/1393) | R12 attribute ownership | Open | A marker-free INSERT needs a test that also excludes stray model-space attributes. |
| [#1392](https://github.com/DomCR/ACadSharp/issues/1392) | Book color input | Open | The resolved book color must be checked independently of the entity color index. |
| [#1391](https://github.com/DomCR/ACadSharp/issues/1391) | Book color output | Open | The writer needs a fixture with both true color and a book reference. See [#1411](https://github.com/DomCR/ACadSharp/pull/1411). |
| [#1355](https://github.com/DomCR/ACadSharp/issues/1355) | SAT solids | Open | Preserving SAT text alone does not establish that AutoCAD opens the rewritten DWG 2000–2010 solids. |
| [#1354](https://github.com/DomCR/ACadSharp/issues/1354) | ACDSDATA schemas | Open | Schema and record ordering need comparison with native DXF output for the affected versions. |
| [#1349](https://github.com/DomCR/ACadSharp/issues/1349) | Nonzero block origin | Fixed | INSERT applies the base point before scale and rotation during explosion. See [#1353](https://github.com/DomCR/ACadSharp/pull/1353). |
| [#1334](https://github.com/DomCR/ACadSharp/issues/1334) | Ownerless FIELD | Open | The common writer accesses the owner handle. A repair must preserve the orphan field where possible. |
| [#1333](https://github.com/DomCR/ACadSharp/issues/1333) | Hatch translation | Fixed | Translation moves the pattern origin and leaves the offset vector unchanged. See [#1406](https://github.com/DomCR/ACadSharp/pull/1406). |
| [#1327](https://github.com/DomCR/ACadSharp/issues/1327) | TABLESTYLE structure | Open | AutoCAD AUDIT acceptance of the rewritten style has not been verified. |
| [#1321](https://github.com/DomCR/ACadSharp/issues/1321) | DWG table export | Open | Legacy reference tests do not establish table counts or AutoCAD acceptance after a full rewrite. |
| [#1299](https://github.com/DomCR/ACadSharp/issues/1299) | Spline conversion | Open | The periodic bounds fix does not verify exported knots, weights and control points in the reported drawing. |
| [#1297](https://github.com/DomCR/ACadSharp/issues/1297) | Frame-only MTEXT | Open | Background fill tests do not cover AC1032 output with only the text frame flag set. |
| [#1283](https://github.com/DomCR/ACadSharp/issues/1283) | Nested block copying | Open | Deep and shared block graphs need tests for reference identity, recursion and construction cost. |
| [#1282](https://github.com/DomCR/ACadSharp/issues/1282) | Oversized XData | Open | The per-application size boundary needs a test for explicit rejection or lossless storage. |
| [#1281](https://github.com/DomCR/ACadSharp/issues/1281) | Long DXF sequences | Open | The parser needs bounded stack use across comments, application records and clipping groups. See [#1319](https://github.com/DomCR/ACadSharp/pull/1319). |
| [#1280](https://github.com/DomCR/ACadSharp/issues/1280) | Turkish locale | Open | Code-page lookup still uses culture-sensitive casing. See [#1314](https://github.com/DomCR/ACadSharp/pull/1314). |
| [#1279](https://github.com/DomCR/ACadSharp/issues/1279) | Missing VERTEX subtype | Open | Resolving the parent polyline type needs coverage for different vertex classes. |
| [#1278](https://github.com/DomCR/ACadSharp/issues/1278) | R12 subclass markers | Open | The duplicate-key path requires a mixed legacy and subclass-marked polyline fixture. |
| [#1277](https://github.com/DomCR/ACadSharp/issues/1277) | Annotative MLeader | Open | Context objects need checks across multiple annotation scales after an unchanged rewrite. |
| [#1264](https://github.com/DomCR/ACadSharp/issues/1264) | Block cell values | Partial | AC1018 and AC1021 expose typed block handles. The reported AC1032 empty-string behavior is a different case. |
| [#1261](https://github.com/DomCR/ACadSharp/issues/1261) | R2009 GeoData | Open | The trailing Civil 3D block needs a reference file with known contents and length. |
| [#1259](https://github.com/DomCR/ACadSharp/issues/1259) | Korean DXF text | Partial | Korean bytes round-trip with KCS5601. The ANSI_949 header and AutoCAD interoperability remain unverified. |
| [#1250](https://github.com/DomCR/ACadSharp/issues/1250) | Rotating arcs | Open | Dimension sweep tests do not cover the sign of transformed ARC start and end angles. |
| [#1234](https://github.com/DomCR/ACadSharp/issues/1234) | Long summary fields | Open | The AC1018 text encoding fix does not address the 16,383-character size boundary. |
| [#1185](https://github.com/DomCR/ACadSharp/issues/1185) | Dynamic block properties | Question | Requests an example for accessing properties. No specific failing reader operation is identified. |
| [#1184](https://github.com/DomCR/ACadSharp/issues/1184) | Shade plot DPI | Open | The setter still rejects values below 100. Handling invalid file values needs a layout preservation test. |
| [#1180](https://github.com/DomCR/ACadSharp/issues/1180) | LEADER text box | Fixed | Linked MTEXT supplies width and height. Tests compare DWG and DXF samples from AC1021 through AC1032. |
| [#1172](https://github.com/DomCR/ACadSharp/issues/1172) | Missing AC1032 inserts | Open | Entity handles and owners must be compared before and after the reported drawing is rewritten. |
| [#1161](https://github.com/DomCR/ACadSharp/issues/1161) | R14 linetype handles | Fixed | The current writer emits the hard pointer only when the linetype is not ByLayer. |
| [#1157](https://github.com/DomCR/ACadSharp/issues/1157) | Reserved block records | Open | Recovery must preserve existing ownership when reserved blocks are absent or duplicated. |
| [#1131](https://github.com/DomCR/ACadSharp/issues/1131) | Native TArch objects | Open | The overlapping import proposals do not establish complete object decoding and structured JSON export. |
| [#1089](https://github.com/DomCR/ACadSharp/issues/1089) | Table cell margins | Open | Reading margin values does not verify that AutoCAD retains overrides on regeneration. |
| [#1071](https://github.com/DomCR/ACadSharp/issues/1071) | DWF support | Open | A separate format reader or writer is required beyond the current DWG and DXF implementation. |
| [#980](https://github.com/DomCR/ACadSharp/issues/980) | MULTILEADER gaps | Open | Break data and visible dogleg rendering need separate checks with a reference drawing. |
| [#854](https://github.com/DomCR/ACadSharp/issues/854) | TransformBy equivalent | Question | The library exposes ApplyTransform. The request asks about API usage. |
| [#849](https://github.com/DomCR/ACadSharp/issues/849) | Block text bounds | Open | Correct bounds depend on font metrics, justification and the block transform. |
| [#770](https://github.com/DomCR/ACadSharp/issues/770) | XCLIP coordinates | Question | The question concerns applying each INSERT transform to shared clipping data. Matrix order still needs verification. |
| [#730](https://github.com/DomCR/ACadSharp/issues/730) | Text justification | Open | Moving the alignment point does not verify the visual result of all DWG alignment combinations. |
| [#729](https://github.com/DomCR/ACadSharp/issues/729) | Block insertion and cloning | Question | Requests examples for attributes and styles without an isolated serialization failure. |
| [#728](https://github.com/DomCR/ACadSharp/issues/728) | Text bounds | Open | A reliable expected box needs known font metrics and alignment. |
| [#706](https://github.com/DomCR/ACadSharp/issues/706) | MTEXT rotation | Question | The question concerns rotation through the text direction vector, exposed as AlignmentPoint. |
| [#689](https://github.com/DomCR/ACadSharp/issues/689) | Cloned block attributes | Open | Attribute placement needs comparison after cloning between documents with different block transforms. |
| [#674](https://github.com/DomCR/ACadSharp/issues/674) | DXF summary information | Question | The request concerns DXF metadata. DWG SummaryInfo handling does not establish a DXF mapping. |
| [#640](https://github.com/DomCR/ACadSharp/issues/640) | XData handle byte order | Open | The encoded handle needs comparison with a known native record in each affected format. |
| [#632](https://github.com/DomCR/ACadSharp/issues/632) | MULTILEADER block graphics | Open | Rebuilding the display block requires reference geometry and a regeneration check. |
| [#607](https://github.com/DomCR/ACadSharp/issues/607) | Text alignment | Question | Requests guidance on using justification and the alignment point. |
| [#551](https://github.com/DomCR/ACadSharp/issues/551) | Alignment after edits | Open | Replacing a string changes its measured width. Transforming the existing alignment point does not recalculate text layout. |
| [#535](https://github.com/DomCR/ACadSharp/issues/535) | AdjustAlignment API | Open | Automatic layout needs font measurement and justification rules beyond the current transform operation. |
| [#263](https://github.com/DomCR/ACadSharp/issues/263) | ODA specification | Question | This tracks external specification errata. Individual discrepancies need file-level reproductions. |
| [#200](https://github.com/DomCR/ACadSharp/issues/200) | Async file reading | Open | The proposed asynchronous API does not yet cover both readers. See [#283](https://github.com/DomCR/ACadSharp/pull/283). |

</details>

## Features

ACadSharp allows to read or create CAD files using .Net and also extract or modify existing content in the files, the main features may be listed as: 

- Read/Write Dxf binary files
- Read/Write Dxf ASCII files
- Read Dwg files
- Write Dwg files
- Extract/Modify the geometric information from the different [entities](https://help.autodesk.com/view/OARX/2021/ENU/?guid=GUID-7D07C886-FD1D-4A0C-A7AB-B4D21F18E484) in the model
- Control over the table elements like Blocks, Layers and Styles, allows you to read, create or modify the different tables

For other format export like svg, image, json or pdf check :construction: [ACadSharp.Formats](https://github.com/DomCR/ACadSharp.Formats) :construction:.

#### Compatible Dwg/Dxf versions:

|      | DxfReader | DxfWriter | DwgReader | DwgWriter |
------ | :-------: | :-------: | :-------: | :-------: |
AC1006 |    :x:    |   :x:     |    :heavy_check_mark:    |    :x:    |
AC1009 |    :heavy_check_mark:    |   :heavy_check_mark:     |    :heavy_check_mark:    |    :heavy_check_mark:    |
AC1012 |    :heavy_check_mark:    |   :heavy_check_mark:     |    :heavy_check_mark:    |    :heavy_check_mark:    |
AC1014 |    :heavy_check_mark:    |   :heavy_check_mark:     |    :heavy_check_mark:    |    :heavy_check_mark:    |
AC1015 |    :heavy_check_mark:    |   :heavy_check_mark:     |    :heavy_check_mark:    |    :heavy_check_mark:    |
AC1018 |    :heavy_check_mark:    |   :heavy_check_mark:     |    :heavy_check_mark:    |    :heavy_check_mark:    |
AC1021 |    :heavy_check_mark:    |   :heavy_check_mark:     |    :heavy_check_mark:    |    :heavy_check_mark:    |
AC1024 |    :heavy_check_mark:    |   :heavy_check_mark:     |    :heavy_check_mark:    |    :heavy_check_mark:    |
AC1027 |    :heavy_check_mark:    |   :heavy_check_mark:     |    :heavy_check_mark:    |    :heavy_check_mark:    |
AC1032 |    :heavy_check_mark:    |   :heavy_check_mark:     |    :heavy_check_mark:    |    :heavy_check_mark:    |

R12 output supports a subset of entities. Unsupported legacy objects may be omitted or rejected.

Code Example
---

```c#
public static void Main()
{
	string path = "sample.dwg";
	CadDocument doc = DwgReader.Read(path, onNotification);
}

// Process a notification from the reader
private static void onNotification(object sender, NotificationEventArgs e)
{
	Console.WriteLine(e.Message);
}
```

For more code examples [check](https://github.com/node-projects/acad-ts/tree/master/ACadSharp/src/ACadSharp.Examples).

Building
---

From the repository root run:

```console
git submodule update --init --recursive
dotnet build ACadSharp/src/ACadSharp/ACadSharp.csproj
```
