using ACadSharp.IO;
using ACadSharp.Objects;
using System.IO;
using Xunit;

namespace ACadSharp.Tests.IO.DWG;

public class MultiLeaderStyleFlagsTests
{
	[Theory]
	[InlineData("AC1024")]
	[InlineData("AC1032")]
	public void AnnotativeStyleMatchesDxfAndSurvivesRewrite(string version)
	{
		string path = Path.Combine(TestVariables.SamplesFolder, "sample_" + version);
		var expected = DxfReader.Read(path + "_ascii.dxf").GetCadObject<MultiLeaderStyle>(0xE5);
		Assert.True(expected.IsAnnotative);
		Assert.False(expected.OverwritePropertyValue);
		var drawing = DwgReader.Read(path + ".dwg");
		var style = drawing.GetCadObject<MultiLeaderStyle>(0xE5);
		Assert.Equal(expected.IsAnnotative, style.IsAnnotative);
		Assert.Equal(expected.OverwritePropertyValue, style.OverwritePropertyValue);
		var written = DwgRoundtrip.Roundtrip(drawing).GetCadObject<MultiLeaderStyle>(0xE5);
		Assert.True(written.IsAnnotative);
		Assert.False(written.OverwritePropertyValue);
	}
}
