using ACadSharp.Entities;
using System.Collections.Generic;
using System.Text;

namespace ACadSharp.IO.Templates;

internal class CadModelerGeometryTemplate<T> : CadEntityTemplate<T>
	where T : ModelerGeometry, new()
{
	public List<ulong> MaterialHandles { get; } = new();

	private readonly List<(bool GroupOne, string Text)> _satChunks = new();

	public void AddSatChunk(bool groupOne, string text) => this._satChunks.Add((groupOne, text));

	public CadModelerGeometryTemplate() : base(new T())
	{
	}

	public CadModelerGeometryTemplate(T entity) : base(entity)
	{
	}

	protected override void build(CadDocumentBuilder builder)
	{
		base.build(builder);

		if (this._satChunks.Count > 0)
		{
			// ODA ends a line with group 1 after full group 3 chunks. AutoCAD
			// starts it with group 1, so a short or final group 3 is a suffix.
			int firstThree = this._satChunks.FindIndex(c => !c.GroupOne);
			bool suffix = firstThree > 0 &&
				(this._satChunks[firstThree - 1].Text.Length >= 250 ||
				 !this._satChunks[this._satChunks.Count - 1].GroupOne ||
				 this._satChunks.Exists(c => !c.GroupOne && c.Text.Length < 250));
			var sat = new StringBuilder();
			foreach (var chunk in this._satChunks)
			{
				if (suffix && chunk.GroupOne && sat.Length > 0) sat.Append('\n');
				sat.Append(chunk.Text);
				if (!suffix && chunk.GroupOne) sat.Append('\n');
			}
			if (suffix) sat.Append('\n');
			this.CadObject.SetAcisText(sat.ToString());
		}
	}
}
