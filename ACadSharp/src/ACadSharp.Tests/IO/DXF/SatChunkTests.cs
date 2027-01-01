using ACadSharp.Entities;
using ACadSharp.IO;
using System.IO;
using System.Linq;
using System.Text;
using Xunit;

namespace ACadSharp.Tests.IO.DXF;

public class SatChunkTests
{
	[Theory]
	[InlineData(true, 250)]
	[InlineData(true, 255)]
	[InlineData(false, 255)]
	public void PreservesSplitLinesAndBoundarySpaces(bool prefix, int size)
	{
		var first = new string('x', size - 1) + " ";
		var second = " " + new string('z', size - 1);
		var groups = prefix ? $"3\n{first}\n3\n{second}\n1\n tail #" : $"1\n{first}\n3\n{second}\n3\n tail #";
		string dxf = "0\nSECTION\n2\nENTITIES\n0\nBODY\n5\n11\n100\nAcDbEntity\n8\n0\n100\nAcDbModelerGeometry\n70\n1\n" +
			$"1\n700 0 0 0\n{groups}\n1\nnext #\n0\nENDSEC\n0\nEOF\n";
		using var stream = new MemoryStream(Encoding.ASCII.GetBytes(dxf));
		var body = DxfReader.Read(stream).Entities.OfType<CadBody>().Single();
		Assert.Equal($"700 0 0 0\n{first}{second} tail #\nnext #", body.GetAcisText().TrimEnd('\n'));
	}
}
