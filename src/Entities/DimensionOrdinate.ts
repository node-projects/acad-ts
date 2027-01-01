import { Dimension } from './Dimension.js';
import { DxfFileToken } from '../DxfFileToken.js';
import { DxfSubclassMarker } from '../DxfSubclassMarker.js';
import { BoundingBox } from '../Math/BoundingBox.js';
import { ObjectType } from '../Types/ObjectType.js';
import { DimensionType } from './DimensionType.js';
import { XYZ } from '../Math/XYZ.js';

export class DimensionOrdinate extends Dimension {
	featureLocation: XYZ = new XYZ(0, 0, 0);

	get isOrdinateTypeX(): boolean {
		return (this._flags & DimensionType.OrdinateTypeX) !== 0;
	}
	set isOrdinateTypeX(value: boolean) {
		if (value) {
			this._flags = this._flags | DimensionType.OrdinateTypeX;
		} else {
			this._flags = this._flags & ~DimensionType.OrdinateTypeX;
		}
	}

	leaderEndpoint: XYZ = new XYZ(0, 0, 0);

	get measurement(): number {
		// Construct the DXF object coordinate axes before applying the UCS rotation.
		const z = this.normal.normalize();
		const x = (Math.abs(z.x) < 1 / 64 && Math.abs(z.y) < 1 / 64 ? XYZ.axisY : XYZ.axisZ).cross(z).normalize();
		const y = z.cross(x);
		const displacement = Dimension.subtractPoints(this.featureLocation, this.definitionPoint);
		const angle = (this.isOrdinateTypeX ? 0 : Math.PI / 2) - this.horizontalDirection;
		return Math.abs(displacement.dot(x) * Math.cos(angle) + displacement.dot(y) * Math.sin(angle));
	}

	override get objectName(): string {
		return DxfFileToken.entityDimension;
	}

	override get objectType(): ObjectType {
		return ObjectType.DIMENSION_ORDINATE;
	}

	override get subclassMarker(): string {
		return DxfSubclassMarker.ordinateDimension;
	}

	constructor() {
		super(DimensionType.Ordinate);
	}

	override applyTransform(transform: unknown): void {
		super.applyTransform(transform);
		this.featureLocation = this.applyTransformToPoint(transform, this.featureLocation);
		this.leaderEndpoint = this.applyTransformToPoint(transform, this.leaderEndpoint);
	}

	override getBoundingBox(): BoundingBox {
		return BoundingBox.fromPoints([this.featureLocation, this.leaderEndpoint, this.definitionPoint]);
	}

	override updateBlock(): void {
		this.populateBlock(
			[
				[this.featureLocation, this.definitionPoint],
				[this.definitionPoint, this.leaderEndpoint],
			],
			[this.featureLocation, this.definitionPoint, this.leaderEndpoint],
		);
	}
}
