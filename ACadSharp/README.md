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

The table lists fixes available in DotNetProjects.ACadSharp. Some changes adapt
parts of upstream pull requests. The [regression tests and commit history](https://github.com/node-projects/acad-ts/blob/master/docs/acadsharp-upstream-sync.md#open-pr-and-issue-review-2027-01-01)
show what we verified in each library.

| Upstream reference | What changed in this fork |
| --- | --- |
| [PR #1225](https://github.com/DomCR/ACadSharp/pull/1225) | Closed periodic spline bounds no longer extend to the origin unnecessarily. |
| [PR #1316](https://github.com/DomCR/ACadSharp/pull/1316) | Adds legacy DWG and DXF export, serialization fixes and SVG improvements. |
| [PR #1353](https://github.com/DomCR/ACadSharp/pull/1353) | Exploding an INSERT applies the block base point before scaling and rotation. |
| [PR #1406](https://github.com/DomCR/ACadSharp/pull/1406) | Moving a hatch preserves its pattern spacing. |
| [PR #1407](https://github.com/DomCR/ACadSharp/pull/1407) | DWG export preserves the link between a SHAPE and its shape-file style. |
| [PR #1412](https://github.com/DomCR/ACadSharp/pull/1412) | Local DWG text styles use a null external reference handle. |
| [PR #1423](https://github.com/DomCR/ACadSharp/pull/1423) | Hatch splines use weights only for rational edges. |
| [PR #1459](https://github.com/DomCR/ACadSharp/pull/1459) | Diameter and ordinate dimensions retain linear units when extra flags are set. |
| [PR #1468](https://github.com/DomCR/ACadSharp/pull/1468) | DWG R2000 and later preserve `DIMATFIT` independently of `DIMFIT`. |
| [PR #1471](https://github.com/DomCR/ACadSharp/pull/1471) | Dynamic MTEXT columns retain their count when auto-height omits individual heights. |
| [PR #1473](https://github.com/DomCR/ACadSharp/pull/1473) | Three-point angular dimensions use the arc point to select the angle, including reflex angles. |
| [PR #1478](https://github.com/DomCR/ACadSharp/pull/1478) | Arc dimensions use the extrusion normal to determine the sweep direction. |
| [PR #1479](https://github.com/DomCR/ACadSharp/pull/1479) | Layouts and page setups preserve the paper image origin across DWG and DXF. |
| [PR #1480](https://github.com/DomCR/ACadSharp/pull/1480) | The DWG header includes the page setup dictionary handle. |
| [PR #1483](https://github.com/DomCR/ACadSharp/pull/1483) | Ordinate measurements follow the user coordinate system on rotated and tilted planes. |
| [PR #1487](https://github.com/DomCR/ACadSharp/pull/1487) | Arc lengths use the drawing’s linear scale, units and decimal separator. |
| [Issue #1400](https://github.com/DomCR/ACadSharp/issues/1400) | `TILEMODELIGHTSYNCH` round-trips as a numeric 0 or 1. |
| [Issue #1437](https://github.com/DomCR/ACadSharp/issues/1437) | DWG reads and writes the `MLEADERSTYLE` annotative and property override flags in the correct order. |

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
