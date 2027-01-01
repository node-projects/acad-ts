using ACadSharp.Entities;
using ACadSharp.IO;
using System;
using System.IO;
using System.Linq;
using Xunit;

namespace ACadSharp.Tests.IO.DXF;

public class DxfMultibyteTests
{
	[Theory]
	[InlineData("ANSI_936", "中文", "D6-D0-CE-C4")]
	[InlineData("ANSI_950", "中文", "A4-A4-A4-E5")]
	[InlineData("ANSI_932", "日本語ｱ", "93-FA-96-7B-8C-EA-B1")]
	[InlineData("KCS5601", "한글", "C7-D1-B1-DB")]
	public void LegacyTextUsesDeclaredCodePage(string codePage, string text, string expected)
	{
		foreach (bool binary in new[] { false, true })
		{
			var doc = new CadDocument(ACadVersion.AC1018);
			doc.Header.CodePage = codePage;
			doc.Entities.Add(new TextEntity { Value = text });
			using var output = new MemoryStream();
			DxfWriter.Write(output, doc, binary);
			var bytes = output.ToArray();
			Assert.Contains(expected, BitConverter.ToString(bytes));
			using var input = new MemoryStream(bytes);
			Assert.Equal(text, DxfReader.Read(input).Entities.OfType<TextEntity>().Single().Value);
		}
	}
}
