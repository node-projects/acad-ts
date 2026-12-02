import { DwgLocalSectionMap } from './DwgLocalSectionMap.js';
import { DwgSectionDefinition as Section } from './DwgSectionDefinition.js';

const sectionNames = [Section.header, Section.auxHeader, Section.classes, Section.handles,
	Section.template, Section.objFreeSpace, Section.acDbObjects, Section.revHistory,
	Section.summaryInfo, Section.preview, Section.appInfo, Section.fileDepList, Section.acDsPrototype];

export class DwgSectionDescriptor {
	readonly pageType: number = 0x4163043B;

	name: string = '';

	compressedSize: number = 0;

	pageCount: number = 0;

	decompressedSize: number = 0x7400;

	private _compressed: number = 2;

	get compressedCode(): number {
		return this._compressed;
	}
	set compressedCode(value: number) {
		if (value === 1 || value === 2) {
			this._compressed = value;
		} else {
			throw new Error('Invalid compressed code');
		}
	}

	get isCompressed(): boolean {
		return this._compressed === 2;
	}

	sectionId: number = 0;

	encrypted: number = 0;

	hashCode: number | null = null;

	encoding: number | null = null;

	localSections: DwgLocalSectionMap[] = [];

	constructor(name?: string) {
		if (name !== undefined) {
			this.name = name;
			// Empty and vendor sections retain zero until a reader or writer assigns an ID.
			this.sectionId = sectionNames.indexOf(name) + 1;
		}
	}
}
