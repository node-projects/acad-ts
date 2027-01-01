using ACadSharp.Entities;
using ACadSharp.IO;
using System.IO;
using System.Linq;
using Xunit;

namespace ACadSharp.Tests.IO.DWG;

public class LeaderExtentTests
{
	[Theory]
	[InlineData("AC1021")]
	[InlineData("AC1024")]
	[InlineData("AC1027")]
	[InlineData("AC1032")]
	public void LeaderBoxMatchesDxfAndAttachedText(string version)
	{
		string sample = Path.Combine(TestVariables.SamplesFolder, $"sample_{version}");
		var leader = DwgReader.Read(sample + ".dwg").Entities.OfType<Leader>().Single();
		var dxf = DxfReader.Read(sample + "_ascii.dxf").Entities.OfType<Leader>().Single();
		var text = Assert.IsType<MText>(leader.AssociatedAnnotation);
		Assert.Equal(16.37400410337938, dxf.TextWidth, 10);
		Assert.Equal(1.844821309997273, dxf.TextHeight, 10);
		Assert.Equal(dxf.TextWidth, leader.TextWidth, 10);
		Assert.Equal(dxf.TextHeight, leader.TextHeight, 10);
		Assert.Equal(text.HorizontalWidth, leader.TextWidth);
		Assert.Equal(text.VerticalHeight, leader.TextHeight);
		Assert.True(leader.ArrowHeadEnabled);
	}
}
