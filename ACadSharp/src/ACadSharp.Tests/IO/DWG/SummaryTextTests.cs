using Xunit;

namespace ACadSharp.Tests.IO.DWG;

public class SummaryTextTests
{
	[Theory]
	[InlineData(ACadVersion.AC1018)]
	[InlineData(ACadVersion.AC1021)]
	public void PreservesSummaryTextAcrossPages(ACadVersion version)
	{
		var doc = new CadDocument(version);
		var info = doc.SummaryInfo;
		info.Title = "日本語 Grüße €";
		info.Comments = new string('x', 640) + @" literal \U+0041";
		info.Properties.Add("図面", "東京");
		var restored = DwgRoundtrip.Roundtrip(doc).SummaryInfo;
		Assert.Equal(info.Title, restored.Title);
		Assert.Equal(info.Comments, restored.Comments);
		Assert.Equal("東京", restored.Properties["図面"]);
	}
}
