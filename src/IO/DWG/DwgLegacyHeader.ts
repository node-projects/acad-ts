import { CadHeader } from '../../Header/CadHeader.js';
import { Color } from '../../Color.js';
import { XY, XYZ } from '../../Math/index.js';
import { decodeCadString } from '../TextEncoding.js';

// Byte offsets shared by R10/R11; R12 adds VISRETAIN at 0x6BB.
// The header's declared end limits the older versions to their available prefix.
type Kind = 'bool' | 'byte' | 'short' | 'double' | 'text' | 'xy' | 'xyz' | 'color' | 'date' | 'time';
const fields: [string, number, Kind, number][] = [
  ['modelSpaceInsertionBase', 94, 'xyz', 24],
  ['polylineLineTypeGeneration', 118, 'bool', 2],
  ['modelSpaceExtMin', 120, 'xyz', 24],
  ['modelSpaceExtMax', 144, 'xyz', 24],
  ['modelSpaceLimitsMin', 168, 'xy', 16],
  ['modelSpaceLimitsMax', 184, 'xy', 16],
  ['orthoMode', 296, 'bool', 2],
  ['regenerationMode', 298, 'bool', 2],
  ['fillMode', 300, 'bool', 2],
  ['quickTextMode', 302, 'bool', 2],
  ['lineTypeScale', 306, 'double', 8],
  ['textHeightDefault', 314, 'double', 8],
  ['traceWidthDefault', 322, 'double', 8],
  ['linearUnitFormat', 356, 'short', 2],
  ['linearUnitPrecision', 358, 'short', 2],
  ['sketchIncrement', 378, 'double', 8],
  ['filletRadius', 386, 'double', 8],
  ['angularUnit', 394, 'short', 2],
  ['angularUnitPrecision', 396, 'short', 2],
  ['objectSnapMode', 400, 'short', 2],
  ['attributeVisibility', 402, 'short', 2],
  ['menuFileName', 404, 'text', 15],
  ['dimensionScaleFactor', 419, 'double', 8],
  ['dimensionArrowSize', 427, 'double', 8],
  ['dimensionExtensionLineOffset', 435, 'double', 8],
  ['dimensionLineIncrement', 443, 'double', 8],
  ['dimensionExtensionLineExtension', 451, 'double', 8],
  ['dimensionPlusTolerance', 459, 'double', 8],
  ['dimensionMinusTolerance', 467, 'double', 8],
  ['dimensionTextHeight', 475, 'double', 8],
  ['dimensionCenterMarkSize', 483, 'double', 8],
  ['dimensionTickSize', 491, 'double', 8],
  ['dimensionGenerateTolerances', 499, 'bool', 1],
  ['dimensionLimitsGeneration', 500, 'bool', 1],
  ['dimensionTextInsideHorizontal', 501, 'bool', 1],
  ['dimensionTextOutsideHorizontal', 502, 'bool', 1],
  ['dimensionSuppressFirstExtensionLine', 503, 'bool', 1],
  ['dimensionSuppressSecondExtensionLine', 504, 'bool', 1],
  ['dimensionTextVerticalAlignment', 505, 'byte', 1],
  ['limitCheckingOn', 506, 'bool', 2],
  ['elevation', 553, 'double', 8],
  ['thicknessDefault', 561, 'double', 8],
  ['blipMode', 739, 'bool', 2],
  ['dimensionZeroHandling', 741, 'byte', 1],
  ['dimensionRounding', 742, 'double', 8],
  ['dimensionLineExtension', 750, 'double', 8],
  ['dimensionBlockName', 758, 'text', 33],
  ['currentEntityColor', 795, 'color', 2],
  ['createDateTime', 799, 'date', 8],
  ['updateDateTime', 807, 'date', 8],
  ['totalEditingTime', 815, 'time', 8],
  ['userElapsedTimeSpan', 823, 'time', 8],
  ['userTimer', 831, 'bool', 2],
  ['sketchPolylines', 835, 'bool', 2],
  ['angleBase', 851, 'double', 8],
  ['angularDirection', 859, 'short', 2],
  ['pointDisplayMode', 861, 'short', 2],
  ['pointDisplaySize', 863, 'double', 8],
  ['polylineWidthDefault', 871, 'double', 8],
  ['userShort1', 879, 'short', 2],
  ['userShort2', 881, 'short', 2],
  ['userShort3', 883, 'short', 2],
  ['userShort4', 885, 'short', 2],
  ['userShort5', 887, 'short', 2],
  ['userDouble1', 889, 'double', 8],
  ['userDouble2', 897, 'double', 8],
  ['userDouble3', 905, 'double', 8],
  ['userDouble4', 913, 'double', 8],
  ['userDouble5', 921, 'double', 8],
  ['dimensionAlternateUnitDimensioning', 929, 'bool', 1],
  ['dimensionAlternateUnitDecimalPlaces', 930, 'byte', 1],
  ['associatedDimensions', 931, 'bool', 1],
  ['updateDimensionsWhileDragging', 932, 'bool', 1],
  ['dimensionPostFix', 933, 'text', 16],
  ['dimensionAlternateDimensioningSuffix', 949, 'text', 16],
  ['dimensionAlternateUnitScaleFactor', 965, 'double', 8],
  ['dimensionLinearScaleFactor', 973, 'double', 8],
  ['numberOfSplineSegments', 981, 'short', 2],
  ['showSplineControlPoints', 983, 'bool', 2],
  ['chamferDistance1', 989, 'double', 8],
  ['chamferDistance2', 997, 'double', 8],
  ['mirrorText', 1005, 'bool', 2],
  ['modelSpaceOrigin', 1019, 'xyz', 24],
  ['modelSpaceXAxis', 1043, 'xyz', 24],
  ['modelSpaceYAxis', 1067, 'xyz', 24],
  ['dimensionTextOutsideExtensions', 1149, 'bool', 1],
  ['dimensionBlockNameFirst', 1150, 'text', 33],
  ['dimensionBlockNameSecond', 1183, 'text', 33],
  ['dimensionSeparateArrowBlocks', 1216, 'bool', 1],
  ['dimensionTextInsideExtensions', 1217, 'bool', 1],
  ['dimensionSuppressOutsideExtensions', 1218, 'bool', 1],
  ['dimensionTextVerticalPosition', 1219, 'double', 8],
  ['surfaceDensityU', 1270, 'short', 2],
  ['surfaceDensityV', 1272, 'short', 2],
  ['surfaceType', 1274, 'short', 2],
  ['surfaceMeshTabulationCount1', 1276, 'short', 2],
  ['surfaceMeshTabulationCount2', 1278, 'short', 2],
  ['splineType', 1292, 'short', 2],
  ['worldView', 1308, 'bool', 2],
  ['dimensionLineColor', 1329, 'color', 2],
  ['dimensionExtensionLineColor', 1331, 'color', 2],
  ['dimensionTextColor', 1333, 'color', 2],
  ['shadeEdge', 1335, 'short', 2],
  ['shadeDiffuseToAmbientPercentage', 1337, 'short', 2],
  ['unitMode', 1341, 'short', 2],
  ['dimensionToleranceScaleFactor', 1503, 'double', 8],
  ['paperSpaceUcsOrigin', 1511, 'xyz', 24],
  ['paperSpaceUcsXAxis', 1535, 'xyz', 24],
  ['paperSpaceUcsYAxis', 1559, 'xyz', 24],
  ['showModelSpace', 1585, 'bool', 2],
  ['paperSpaceLimitsChecking', 1587, 'bool', 2],
  ['paperSpaceExtMin', 1591, 'xyz', 24],
  ['paperSpaceExtMax', 1615, 'xyz', 24],
  ['paperSpaceLimitsMin', 1639, 'xy', 16],
  ['paperSpaceLimitsMax', 1655, 'xy', 16],
  ['paperSpaceInsertionBase', 1671, 'xyz', 24],
  ['maxViewportCount', 1705, 'short', 2],
  ['dimensionLineGap', 1707, 'double', 8],
  ['paperSpaceElevation', 1715, 'double', 8],
  ['retainXRefDependentVisibilitySettings', 1723, 'bool', 2],
];

export function readLegacyHeader(data: Uint8Array, header: CadHeader, end: number, encoding: string): void {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  for (const [property, offset, kind, size] of fields) {
    if (offset + size > end || !(property in header)) continue;
    let value: unknown;
    switch (kind) {
      case 'bool': value = (size === 1 ? view.getUint8(offset) : view.getInt16(offset, true)) !== 0; break;
      case 'byte': value = view.getUint8(offset); break;
      case 'short': value = view.getInt16(offset, true); break;
      case 'double': value = view.getFloat64(offset, true); break;
      case 'color': value = new Color(view.getInt16(offset, true)); break;
      case 'text': value = decodeCadString(data.subarray(offset, offset + size), encoding).replace(/\0.*$/, ''); break;
      case 'xy': value = new XY(view.getFloat64(offset, true), view.getFloat64(offset + 8, true)); break;
      case 'xyz': value = new XYZ(view.getFloat64(offset, true), view.getFloat64(offset + 8, true), view.getFloat64(offset + 16, true)); break;
      case 'date': value = new Date((view.getInt32(offset, true) - 2440587.5) * 86400000 + Math.max(0, view.getInt32(offset + 4, true))); break;
      case 'time': value = Math.max(0, view.getInt32(offset, true)) * 86400000 + Math.max(0, view.getInt32(offset + 4, true)); break;
    }
    Reflect.set(header, property, value);
  }
  if (end >= 553) header.menuFileName += decodeCadString(data.subarray(508, 553), encoding).replace(/\0.*$/, '');
}

