import { Entity } from './Entity.js';
import { CadObject } from '../CadObject.js';
import { CadDocument } from '../CadDocument.js';
import { DxfFileToken } from '../DxfFileToken.js';
import { DxfSubclassMarker } from '../DxfSubclassMarker.js';
import { ObjectType } from '../Types/ObjectType.js';
import { TextStyle } from '../Tables/TextStyle.js';
import { AttachmentPointType } from './AttachmentPointType.js';
import { BackgroundFillFlags } from './BackgroundFillFlags.js';
import { ColumnType } from './ColumnType.js';
import { DrawingDirectionType } from './DrawingDirectionType.js';
import { LineSpacingStyleType } from './LineSpacingStyleType.js';
import { Color } from '../Color.js';
import { CollectionChangedEventArgs } from '../CollectionChangedEventArgs.js';
import { IText } from './IText.js';
import { BoundingBox } from '../Math/BoundingBox.js';
import { Transform } from '../Math/Transform.js';
import { XY } from '../Math/XY.js';
import { XYZ } from '../Math/XYZ.js';
import { TextProcessor } from '../Text/TextProcessor.js';

export class TextColumnData {
	columnType: ColumnType = ColumnType.NoColumns;
	/** DWG stores a count without heights for dynamic auto-height columns. */
	autoHeightColumnCount = 0;
	get columnCount(): number {
		return this.heights.length === 0 && this.autoHeight && this.columnType === ColumnType.DynamicColumns
			? this.autoHeightColumnCount : this.heights.length;
	}
	flowReversed: boolean = false;
	autoHeight: boolean = false;
	width: number = 0;
	gutter: number = 0;
	heights: number[] = [];

	clone(): TextColumnData {
		const c = new TextColumnData();
		c.columnType = this.columnType;
		c.flowReversed = this.flowReversed;
		c.autoHeight = this.autoHeight;
		c.autoHeightColumnCount = this.autoHeightColumnCount;
		c.width = this.width;
		c.gutter = this.gutter;
		c.heights = [...this.heights];
		return c;
	}
}

export class MText extends Entity implements IText {
	alignmentPoint: XYZ = new XYZ(0, 0, 0);

	attachmentPoint: AttachmentPointType = AttachmentPointType.TopLeft;

	backgroundColor: Color | null = Color.byBlock;

	backgroundFillFlags: BackgroundFillFlags = BackgroundFillFlags.None;

	backgroundScale: number = 1.5;

	backgroundTransparency: number = 0;

	get columnData(): TextColumnData | null {
		return this._columnData;
	}
	set columnData(value: TextColumnData | null) {
		this._columnData = value;
	}

	drawingDirection: DrawingDirectionType = DrawingDirectionType.LeftToRight;

	get hasColumns(): boolean {
		return this._columnData != null && this._columnData.columnType !== ColumnType.NoColumns;
	}

	height: number = 1.0;

	horizontalWidth: number = 0.9;

	insertPoint: XYZ = new XYZ(0, 0, 0);

	isAnnotative: boolean = false;

	lineSpacing: number = 1.0;

	lineSpacingStyle: LineSpacingStyleType = LineSpacingStyleType.AtLeast;

	normal: XYZ = new XYZ(0, 0, 1);

	override get objectName(): string {
		return DxfFileToken.entityMText;
	}

	override get objectType(): ObjectType {
		return ObjectType.MTEXT;
	}

	get plainText(): string {
		return TextProcessor.parse(this._value).result;
	}

	rectangleHeight: number = 0;

	rectangleWidth: number = 0;

	get rotation(): number {
		return Math.atan2(this.alignmentPoint.y, this.alignmentPoint.x);
	}
	set rotation(value: number) {
		this.alignmentPoint = new XYZ(Math.cos(value), Math.sin(value), 0,);
	}

	get style(): TextStyle {
		return this._style;
	}
	set style(value: TextStyle) {
		if (value == null) {
			throw new Error('value cannot be null');
		}
		this._style = this.updateTableEntry(value, style => this._style = style, this.document?.textStyles ?? null);
	}

	override get subclassMarker(): string {
		return DxfSubclassMarker.mText;
	}

	get value(): string {
		return this._value;
	}
	set value(v: string) {
		this._value = v;
	}

	verticalHeight: number = 0.2;

	private _style: TextStyle = TextStyle.default;
	private _value: string = '';
	private _columnData: TextColumnData | null = new TextColumnData();

	constructor(value: string = '') {
		super();
		this.value = value;
	}

	override applyTransform(transform: unknown): void {
		if (!(transform instanceof Transform)) {
			return;
		}

		this.insertPoint = this.applyTransformToPoint(transform, this.insertPoint);
		const alignment = this.applyTransformToVector(transform, this.alignmentPoint);
		if (alignment.getLength() > 0) {
			this.alignmentPoint = alignment.normalize();
		}
		this.normal = this.transformNormal(transform, this.normal);

		const scale = this.getTransformAxisScale(transform);
		const safeX = scale.x === 0 ? 1 : scale.x;
		const safeY = scale.y === 0 ? 1 : scale.y;
		this.height *= safeY;
		this.horizontalWidth *= safeX;
		this.rectangleWidth *= safeX;
		this.rectangleHeight *= safeY;
		this.verticalHeight *= safeY;
	}

	override clone(): CadObject {
		const clone = super.clone() as MText;
		clone._style = this._style.clone() as TextStyle;
		if (this._columnData) {
			clone._columnData = this._columnData.clone();
		}
		return clone;
	}

	override getBoundingBox(): BoundingBox {
		const lines = this.getPlainTextLines();
		const lineCount = Math.max(1, lines.length);
		const estimatedWidth = this.rectangleWidth > 0
			? this.rectangleWidth
			: Math.max(...lines.map((line) => line.length), 0) * this.height * this.horizontalWidth * 0.6;
		const estimatedHeight = this.rectangleHeight > 0
			? this.rectangleHeight
			: this.height * (1 + (lineCount - 1) * this.lineSpacing);

		let offsetX = 0;
		switch (this.attachmentPoint) {
			case AttachmentPointType.TopCenter:
			case AttachmentPointType.MiddleCenter:
			case AttachmentPointType.BottomCenter:
				offsetX = -estimatedWidth / 2;
				break;
			case AttachmentPointType.TopRight:
			case AttachmentPointType.MiddleRight:
			case AttachmentPointType.BottomRight:
				offsetX = -estimatedWidth;
				break;
		}

		let offsetY = 0;
		switch (this.attachmentPoint) {
			case AttachmentPointType.MiddleLeft:
			case AttachmentPointType.MiddleCenter:
			case AttachmentPointType.MiddleRight:
				offsetY = -estimatedHeight / 2;
				break;
			case AttachmentPointType.BottomLeft:
			case AttachmentPointType.BottomCenter:
			case AttachmentPointType.BottomRight:
				offsetY = -estimatedHeight;
				break;
		}

		const rotation = this.rotation;
		const corners = [
			new XY(offsetX, offsetY),
			new XY(offsetX + estimatedWidth, offsetY),
			new XY(offsetX, offsetY + estimatedHeight),
			new XY(offsetX + estimatedWidth, offsetY + estimatedHeight),
		].map((point) => {
			const rotated = XY.rotate(point, rotation);
			return new XYZ(this.insertPoint.x + rotated.x, this.insertPoint.y + rotated.y, this.insertPoint.z);
		});

		return BoundingBox.fromPoints(corners);
	}

	getPlainTextLines(): string[] {
		return this.plainText.split(/\r\n|\r|\n/);
	}

	getTextLines(): string[] {
		const combined = this._value.replace(/\\P/gi, '\n');
		return combined.split(/\r\n|\r|\n/);
	}

	/** @internal */
	assignDocument(doc: CadDocument): void {
		super.assignDocument(doc);
		this._style = this.updateTableEntry(this._style, style => this._style = style, doc.textStyles);
	}

	/** @internal */
	unassignDocument(): void {
		this.document?.textStyles?.removeReference(this._style.name, this);
		super.unassignDocument();
		this._style = this._style.clone() as TextStyle;
	}

	protected override _tableOnRemove(sender: unknown, e: CollectionChangedEventArgs): void {
		super._tableOnRemove(sender, e);
		if (e.item === this._style) {
			this._style = this.document!.textStyles.get(TextStyle.defaultName)!;
		}
	}
}

export { AttachmentPointType } from './AttachmentPointType.js';

export { DrawingDirectionType } from './DrawingDirectionType.js';

export { LineSpacingStyleType } from './LineSpacingStyleType.js';

export { BackgroundFillFlags } from './BackgroundFillFlags.js';

export { ColumnType } from './ColumnType.js';
