import { Entity } from './Entity.js';
import { DxfFileToken } from '../DxfFileToken.js';
import { DxfSubclassMarker } from '../DxfSubclassMarker.js';
import { BoundingBox } from '../Math/BoundingBox.js';
import { ObjectType } from '../Types/ObjectType.js';
import { OleObjectType } from './OleObjectType.js';
import { XYZ } from '../Math/XYZ.js';

export class Ole2Frame extends Entity {
	binaryData: Uint8Array = new Uint8Array(0);
	/** Embedded OLE payload, excluding the OLE2FRAME metadata header. */
	oleData: Uint8Array = new Uint8Array(0);

	isPaperSpace: boolean = false;

	lowerRightCorner: XYZ = new XYZ(0, 0, 0);

	override get objectName(): string {
		return DxfFileToken.entityOle2Frame;
	}

	override get objectType(): ObjectType {
		return ObjectType.OLE2FRAME;
	}

	oleObjectType: OleObjectType = OleObjectType.Embedded;

	sourceApplication: string = '';

	override get subclassMarker(): string {
		return DxfSubclassMarker.ole2Frame;
	}

	upperLeftCorner: XYZ = new XYZ(1, 1, 0);

	version: number = 2;

	/** DWG R2000+ lock-aspect byte (DXF 73); kept for round trips. */
	lockAspect: number = 3;

	override applyTransform(transform: unknown): void {
		this.upperLeftCorner = this.applyTransformToPoint(transform, this.upperLeftCorner);
		this.lowerRightCorner = this.applyTransformToPoint(transform, this.lowerRightCorner);
	}

	override getBoundingBox(): BoundingBox {
		return BoundingBox.fromPoints([this.upperLeftCorner, this.lowerRightCorner]);
	}
}
