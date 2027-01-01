using ACadSharp.Entities;
using ACadSharp.IO;
using ACadSharp.Tables;
using ACadSharp.XData;
using System.IO;
using Xunit;

namespace ACadSharp.Tests.IO.DWG;

public class LegacyTableReferenceTests
{
	[Theory]
	[InlineData("AC1014")]
	[InlineData("AC1015")]
	public void ReadsStoredTableBlockReference(string version)
	{
		var doc = DwgReader.Read(Path.Combine(TestVariables.SamplesFolder, $"sample_{version}.dwg"));
		var table = doc.GetCadObject<TableEntity>(0x528);
		Assert.Same(doc.GetCadObject<BlockRecord>(0x570), table.Block);
		Assert.Equal("*T9", table.Block.Name);
		Assert.Equal(7, table.Rows.Count);
		Assert.Equal(3, table.Columns.Count);
		Assert.Equal(774.865723661128, table.InsertPoint.X, 9);
		Assert.Equal(48.538786038098586, table.InsertPoint.Y, 9);
		Assert.Equal("*T16", doc.GetCadObject<TableEntity>(0xA35).Block.Name);
	}

	[Fact]
	public void TransformedTableKeepsItsBlockAndXData()
	{
		var doc = DwgReader.Read(Path.Combine(TestVariables.SamplesFolder, "sample_AC1015.dwg"));
		var table = doc.GetCadObject<TableEntity>(0x528);
		table.XScale = 2;
		table.YScale = 3;
		table.Rotation = 0.5;
		var app = new AppId("ACE_TABLE_TYPE");
		doc.AppIds.Add(app);
		table.ExtendedData.Add(app, new ExtendedData(new ExtendedDataRecord[] { new ExtendedDataString("TEST") }));
		var result = DwgRoundtrip.Roundtrip(doc).GetCadObject<TableEntity>(table.Handle);
		Assert.Equal(table.Block.Handle, result.Block.Handle);
		Assert.Equal(table.InsertPoint, result.InsertPoint);
		Assert.Equal(2, result.XScale);
		Assert.Equal(3, result.YScale);
		Assert.Equal(0.5, result.Rotation);
		Assert.True(result.ExtendedData.TryGet(app.Name, out var data));
		Assert.Equal("TEST", data.Records[0].RawValue);
	}
}
