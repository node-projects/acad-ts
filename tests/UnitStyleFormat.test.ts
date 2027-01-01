import { expect, test } from 'vitest';
import { UnitStyleFormat } from '../src/Types/Units/UnitStyleFormat.js';

test('scientific dimensions match ACadSharp exponent width and drawing separator', () => {
	const format = new UnitStyleFormat();
	expect(format.toScientific(10.25)).toBe('1.03E+01');
	format.decimalSeparator = ',';
	expect(format.toScientific(0.0125)).toBe('1,25E-02');
	expect(format.toScientific(1e100)).toBe('1E+100');
});
