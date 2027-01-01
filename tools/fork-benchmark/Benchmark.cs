using ACadSharp;
using ACadSharp.Entities;
using ACadSharp.IO;
using CSMath;
using System;
using System.Diagnostics;
using System.IO;
using System.Linq;

var doc = DxfReader.Read(args[0]);
var spline = new Spline { Degree = 3 };
for (int i = 0; i < 128; i++)
	spline.ControlPoints.Add(new XYZ(i, i % 7, i % 3));
for (int i = 0; i < 132; i++)
	spline.Knots.Add(Math.Clamp(i - 3, 0, 125));

Measure("dxf", () =>
{
	using var stream = new MemoryStream();
	DxfWriter.Write(stream, doc, false);
	return stream.ToArray();
});
Measure("spline", () =>
{
	using var stream = new MemoryStream();
	using var writer = new BinaryWriter(stream);
	foreach (var p in spline.PolygonalVertexes(256))
	{
		writer.Write(p.X);
		writer.Write(p.Y);
		writer.Write(p.Z);
	}
	return stream.ToArray();
});

static void Measure(string name, Func<byte[]> run)
{
	for (int i = 0; i < 4; i++) run();
	double[] times = new double[15];
	long[] allocations = new long[times.Length];
	byte[] bytes = null;
	for (int i = 0; i < times.Length; i++)
	{
		long before = GC.GetAllocatedBytesForCurrentThread();
		long start = Stopwatch.GetTimestamp();
		bytes = run();
		times[i] = Stopwatch.GetElapsedTime(start).TotalMilliseconds;
		allocations[i] = GC.GetAllocatedBytesForCurrentThread() - before;
	}
	File.WriteAllBytes(name + ".bin", bytes);
	Console.WriteLine(FormattableString.Invariant($"{name} {times.Order().ElementAt(7):F3} ms {allocations.Order().ElementAt(7)} B"));
}
