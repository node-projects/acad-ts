using ACadSharp.Entities;
using ACadSharp.IO;
using ACadSharp.Objects;
using ACadSharp.Tests.IO.DWG;
using CSMath;
using System;
using System.IO;
using System.Linq;
using System.Text;
using Xunit;

namespace ACadSharp.Tests.IO;

public class CadFidelityTests
{
	private static T ReadEntity<T>(string name, string subclass, string codes) where T : Entity
	{
		string dxf = $"0\nSECTION\n2\nENTITIES\n0\n{name}\n5\n11\n100\nAcDbEntity\n8\n0\n100\n{subclass}\n{codes}\n0\nENDSEC\n0\nEOF\n";
		using var stream = new MemoryStream(Encoding.ASCII.GetBytes(dxf));
		return DxfReader.Read(stream).Entities.OfType<T>().Single();
	}

	[Fact]
	public void DwgDuration()
	{
		var doc = new CadDocument(ACadVersion.AC1024);
		doc.Header.TotalEditingTime = new TimeSpan(3, 4, 5, 6, 789);
		doc.Header.UserElapsedTimeSpan = new TimeSpan(0, 23, 59, 59, 999);
		var header = DwgRoundtrip.Roundtrip(doc).Header;
		Assert.Equal(doc.Header.TotalEditingTime, header.TotalEditingTime);
		Assert.Equal(doc.Header.UserElapsedTimeSpan, header.UserElapsedTimeSpan);
	}

	[Fact]
	public void DimensionSuppression()
	{
		var doc = new CadDocument(ACadVersion.AC1024);
		doc.Header.DimensionSuppressFirstExtensionLine = false;
		doc.Header.DimensionSuppressSecondExtensionLine = true;
		doc.Header.DimensionSuppressFirstDimensionLine = true;
		doc.Header.DimensionSuppressSecondDimensionLine = false;
		var header = DwgRoundtrip.Roundtrip(doc).Header;
		Assert.True(header.DimensionSuppressFirstDimensionLine);
		Assert.False(header.DimensionSuppressSecondDimensionLine);
		Assert.False(header.DimensionSuppressFirstExtensionLine);
		Assert.True(header.DimensionSuppressSecondExtensionLine);
	}

	[Fact]
	public void GradientClone()
	{
		var source = new HatchGradientPattern();
		source.Colors.Add(new GradientColor { Value = 0.25 });
		var copy = source.Clone();
		Assert.Single(source.Colors);
		Assert.Single(copy.Colors).Value = 0.75;
		Assert.Equal(0.25, source.Colors[0].Value);
	}

	[Fact]
	public void JustifiedText()
	{
		var text = new TextEntity { HorizontalAlignment = TextHorizontalAlignment.Center, AlignmentPoint = new XYZ(2, 4, 0) };
		text.ApplyTransform(Transform.CreateTranslation(new XYZ(1, 2, 0)));
		Assert.Equal(new XYZ(3, 6, 0), text.AlignmentPoint);
	}

	[Fact]
	public void EllipseSampling()
	{
		var ellipse = new Ellipse { Center = new XYZ(3, 4, 0), MajorAxisEndPoint = new XYZ(6, 0, 0), RadiusRatio = 0.5, Normal = new XYZ(0, 0, 2) };
		var points = ellipse.PolygonalVertexes(4);
		Assert.Equal(4, points.Count);
		Assert.Equal(3, points[1].X, 9);
		Assert.Equal(7, points[1].Y, 9);
		Assert.Equal(1, points[3].Y, 9);
		Assert.Equal(7, ellipse.PolarCoordinateRelativeToCenter(Math.PI / 2).Y, 9);
	}

	[Fact]
	public void HatchStyle()
	{
		Assert.Equal(HatchStyleType.Outer, ReadEntity<Hatch>("HATCH", "AcDbHatch", "75\n1").Style);
	}

	[Fact]
	public void HatchSeeds()
	{
		var hatch = ReadEntity<Hatch>("HATCH", "AcDbHatch", "10\n0\n20\n0\n30\n7\n98\n1\n10\n3\n20\n4");
		Assert.Equal(7, hatch.Elevation);
		Assert.Equal(new XY(3, 4), Assert.Single(hatch.SeedPoints));
	}

	[Theory]
	[InlineData(0x123456)]
	[InlineData(unchecked((int)0xC2123456))]
	public void GradientRgb(int rgb)
	{
		var hatch = ReadEntity<Hatch>("HATCH", "AcDbHatch", "450\n1\n453\n1\n463\n0\n63\n1\n421\n" + rgb);
		Assert.Equal(new Color(0x12, 0x34, 0x56), Assert.Single(hatch.GradientColor.Colors).Color);
	}

	[Fact]
	public void GradientIndex()
	{
		var hatch = ReadEntity<Hatch>("HATCH", "AcDbHatch", "450\n1\n453\n1\n463\n0\n63\n1\n421\n" + unchecked((int)0xC1000005));
		Assert.Equal(new Color(5), Assert.Single(hatch.GradientColor.Colors).Color);
	}

	[Fact]
	public void PdfAlias()
	{
		var pdf = ReadEntity<PdfUnderlay>("PDFREFERENCE", "AcDbUnderlayReference", "10\n4\n20\n5\n30\n0");
		Assert.Equal(new XYZ(4, 5, 0), pdf.InsertPoint);
	}

	[Fact]
	public void PdfClip()
	{
		var pdf = ReadEntity<PdfUnderlay>("PDFUNDERLAY", "AcDbUnderlayReference", "11\n1\n21\n2\n11\n6\n21\n7\n281\n65");
		Assert.Equal(new[] { new XY(1, 2), new XY(6, 7) }, pdf.ClipBoundaryVertices);
		Assert.Equal(65, pdf.Contrast);
	}

	[Fact]
	public void VportDisplay()
	{
		var doc = new CadDocument(ACadVersion.AC1024);
		var view = doc.VPorts.First();
		view.SnapRotation = 0.25;
		view.TwistAngle = 0.75;
		view.CircleZoomPercent = 250;
		view.RenderMode = RenderMode.Wireframe;
		using var stream = new MemoryStream();
		DxfWriter.Write(stream, doc);
		using var input = new MemoryStream(stream.ToArray());
		var restored = DxfReader.Read(input).VPorts.First();
		Assert.Equal(0.25, restored.SnapRotation, 9);
		Assert.Equal(0.75, restored.TwistAngle, 9);
		Assert.Equal(250, restored.CircleZoomPercent);
		Assert.Equal(RenderMode.Wireframe, restored.RenderMode);
	}

	[Fact]
	public void DefaultDictionary()
	{
		string dxf = "0\nSECTION\n2\nOBJECTS\n0\nDICTIONARY\n5\nA\n100\nAcDbDictionary\n3\nParent\n350\nB\n" +
			"0\nACDBDICTIONARYWDFLT\n5\nB\n330\nA\n100\nAcDbDictionary\n3\nChild\n350\nC\n100\nAcDbDictionaryWithDefault\n340\nC\n" +
			"0\nXRECORD\n5\nC\n330\nB\n100\nAcDbXrecord\n280\n1\n1\ntest\n0\nENDSEC\n0\nEOF\n";
		using var stream = new MemoryStream(Encoding.ASCII.GetBytes(dxf));
		var dict = DxfReader.Read(stream).GetCadObject<CadDictionaryWithDefault>(0xB);
		Assert.NotNull(dict.DefaultEntry);
		Assert.Same(dict.DefaultEntry, dict.GetEntry<XRecord>("Child"));
	}

	[Fact]
	public void MultipleInsertWritesEachSpacingOnce()
	{
		var doc = new CadDocument(ACadVersion.AC1015);
		var block = new ACadSharp.Tables.BlockRecord("Grid");
		doc.BlockRecords.Add(block);
		doc.Entities.Add(new Insert(block) { ColumnCount = 3, RowCount = 2, ColumnSpacing = 38.125, RowSpacing = 79.875 });
		using var stream = new MemoryStream();
		DwgWriter.Write(stream, doc);

		// AC1015 leaves the object stream uncompressed. Bit doubles need not be byte aligned.
		static string Bits(byte[] bytes) => string.Concat(bytes.Select(b => Convert.ToString(b, 2).PadLeft(8, '0')));
		string bits = Bits(stream.ToArray());
		foreach (double spacing in new[] { 38.125, 79.875 })
		{
			string pattern = Bits(BitConverter.GetBytes(spacing));
			int first = bits.IndexOf(pattern, StringComparison.Ordinal);
			Assert.True(first >= 0);
			Assert.Equal(first, bits.LastIndexOf(pattern, StringComparison.Ordinal));
		}
	}

	[Fact]
	public void LayerNameCase()
	{
		var doc = new CadDocument();
		var layer = new ACadSharp.Tables.Layer("Cable");
		doc.Layers.Add(layer);
		layer.Name = "CABLE";
		Assert.Equal("CABLE", layer.Name);
		Assert.Same(layer, doc.Layers["cable"]);
	}

	[Fact]
	public void ImageClipMode()
	{
		var doc = new CadDocument(ACadVersion.AC1024);
		var image = new RasterImage(new ImageDefinition("photo") { FileName = "photo.png" }) { ClipMode = ClipMode.Inside };
		image.Size = new XY(10, 10);
		image.ClipBoundaryVertices.Add(XY.Zero);
		image.ClipBoundaryVertices.Add(image.Size);
		doc.Entities.Add(image);
		using var stream = new MemoryStream();
		DxfWriter.Write(stream, doc, false);
		using var input = new MemoryStream(stream.ToArray());
		Assert.Equal(ClipMode.Inside, DxfReader.Read(input).Entities.OfType<RasterImage>().Single().ClipMode);
	}
}
