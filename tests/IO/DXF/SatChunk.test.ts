import { expect, it } from 'vitest';
import { DxfReader, CadBody } from '../../../src/index.js';

it.each([[true, 250], [true, 255], [false, 255]] as const)(
  'preserves SAT chunk boundaries (group 3 first %s, size %i)', (prefix, size) => {
    const first = 'x'.repeat(size - 1) + ' ';
    const second = ' ' + 'z'.repeat(size - 1);
    const groups = prefix ? [3, first, 3, second, 1, ' tail #'] : [1, first, 3, second, 3, ' tail #'];
    const dxf = [0, 'SECTION', 2, 'ENTITIES', 0, 'BODY', 5, '11', 100, 'AcDbEntity', 8, '0',
      100, 'AcDbModelerGeometry', 70, 1, 1, '700 0 0 0', ...groups, 1, 'next #', 0, 'ENDSEC', 0, 'EOF', ''].join('\n');
    const [body] = DxfReader.readFromStream(new TextEncoder().encode(dxf)).entities;
    expect(body).toBeInstanceOf(CadBody);
    expect((body as CadBody).getAcisText()).toBe(`700 0 0 0\n${first}${second} tail #\nnext #`);
  },
);
