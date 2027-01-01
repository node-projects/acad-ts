using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace ACadSharp.IO;

internal static class CadTextEncoding
{
	private static readonly Regex _unicodeEscape = new Regex(@"\\U\+([0-9a-f]{4})", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);

	internal static string DecodeUnicodeEscapes(string value) => _unicodeEscape.Replace(value,
		match => ((char)int.Parse(match.Groups[1].Value, NumberStyles.HexNumber, CultureInfo.InvariantCulture)).ToString());

	internal static string EscapeSummaryText(string value, Encoding encoding)
	{
		// Protect a literal escape from the reader's single decoding pass.
		value = _unicodeEscape.Replace(value, m => @"\U+005C" + m.Value.Substring(1));
		// The legacy single-byte encoder substitutes '?' even with strict fallback enabled.
		string decoded = encoding.GetString(encoding.GetBytes(value));
		if (decoded == value) return value;
		var result = new StringBuilder(value.Length);
		for (int i = 0; i < value.Length; ++i)
		{
			if (value[i] == decoded[i]) result.Append(value[i]);
			else result.Append(@"\U+").Append(((int)value[i]).ToString("X4", CultureInfo.InvariantCulture));
		}
		return result.ToString();
	}
}
