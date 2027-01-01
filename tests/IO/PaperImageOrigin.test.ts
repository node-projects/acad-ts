import { expect, it } from 'vitest';
import { PlotSettings, XY } from '../../src/index.js';

it('keeps the DWG point and DXF paper origin coordinates in sync', () => {
  const settings = new PlotSettings('Page');
  settings.paperImageOrigin = new XY(6.5, 11.75);
  expect(settings.paperImageOriginX).toBe(6.5);
  expect(settings.paperImageOriginY).toBe(11.75);
  settings.paperImageOriginX = 3.5;
  settings.paperImageOriginY = 9.25;
  expect(settings.paperImageOrigin).toEqual(new XY(3.5, 9.25));
});
