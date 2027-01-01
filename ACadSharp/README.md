# DotNetProjects.ACadSharp

This [ACadSharp](https://github.com/DomCR/ACadSharp) fork is maintained alongside
[acad-ts](https://github.com/node-projects/acad-ts). It includes legacy DWG/DXF
export, serialization fixes and SVG improvements from
[PR #1316](https://github.com/DomCR/ACadSharp/pull/1316).

```sh
dotnet add package DotNetProjects.ACadSharp
```

The assembly and namespaces remain `ACadSharp`. Remove any direct reference to
the original package before installing this fork.

Check the [upstream documentation](https://domcr.github.io/ACadSharp/index.html) for specific information about the library.

### Features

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
