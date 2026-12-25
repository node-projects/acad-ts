import { ACadVersion } from '../../ACadVersion.js';
import { CadDocument } from '../../CadDocument.js';
import { Entity } from '../../Entities/Entity.js';
import { CadDocumentBuilder } from '../CadDocumentBuilder.js';
import { DwgHeaderHandlesCollection } from './DwgHeaderHandlesCollection.js';
import { DwgReaderConfiguration } from './DwgReaderConfiguration.js';
import { CadBlockRecordTemplate } from '../Templates/CadBlockRecordTemplate.js';

export class DwgDocumentBuilder extends CadDocumentBuilder {
	configuration: DwgReaderConfiguration;

	headerHandles: DwgHeaderHandlesCollection = new DwgHeaderHandlesCollection();

	blockRecordTemplates: CadBlockRecordTemplate[] = [];

	paperSpaceEntities: Entity[] = [];

	modelSpaceEntities: Entity[] = [];

	override get keepUnknownEntities(): boolean { return this.configuration.keepUnknownEntities; }
	override get keepUnknownNonGraphicalObjects(): boolean { return this.configuration.keepUnknownNonGraphicalObjects; }
	override get ignoreProxyGraphics(): boolean { return this.configuration.ignoreProxyGraphics; }
	override get failsafe(): boolean { return this.configuration.failsafe; }

	constructor(version: ACadVersion, document: CadDocument, configuration: DwgReaderConfiguration) {
		super(version, document);
		this.configuration = configuration;
	}

	override buildDocument(): void {
		this.createMissingHandles();

		for (const item of this.blockRecordTemplates) {
			item.setBlockToRecord(this, this.headerHandles);
		}

		this._attachSpaceEntities(this.headerHandles.model_space, this.modelSpaceEntities);
		this._attachSpaceEntities(this.headerHandles.paper_space, this.paperSpaceEntities);

		this.registerTables();
		this.buildTables();
		if (this.documentToBuild.vEntityControl) {
			this.documentToBuild.registerCollection(this.documentToBuild.vEntityControl);
			this.buildTable(this.documentToBuild.vEntityControl);
		}
		this.buildDictionaries();

		super.buildDocument();

		this._ensureDefaultTableEntries();

		this.headerHandles.updateHeader(this.documentToBuild.header, this);
		if (this.configuration.createDefaults) this.documentToBuild.createDefaults();
	}

	private _attachSpaceEntities(spaceHandle: number | null, entities: Entity[]): void {
		if (spaceHandle == null || spaceHandle === 0 || entities.length === 0) {
			return;
		}

		const space = this.blockRecordTemplates.find(template => template.cadObject.handle === spaceHandle);
		if (!space) {
			this.notify(`Block record ${spaceHandle} for ${entities.length} explicit space entit${entities.length === 1 ? 'y' : 'ies'} was not found.`);
			return;
		}

		for (const entity of entities) {
			space.ownedObjectsHandlers.add(entity.handle);
		}
	}

	private _ensureDefaultTableEntries(): void {
		const doc = this.documentToBuild;
		if (doc.lineTypes && typeof doc.lineTypes.createDefaultEntries === 'function') {
			doc.lineTypes.createDefaultEntries();
		}
		if (doc.layers && typeof doc.layers.createDefaultEntries === 'function') {
			doc.layers.createDefaultEntries();
		}
		if (doc.blockRecords && typeof doc.blockRecords.createDefaultEntries === 'function') {
			doc.blockRecords.createDefaultEntries();
		}
		if (doc.textStyles && typeof doc.textStyles.createDefaultEntries === 'function') {
			doc.textStyles.createDefaultEntries();
		}
		if (doc.dimensionStyles && typeof doc.dimensionStyles.createDefaultEntries === 'function') {
			doc.dimensionStyles.createDefaultEntries();
		}
		if (doc.appIds && typeof doc.appIds.createDefaultEntries === 'function') {
			doc.appIds.createDefaultEntries();
		}
		if (doc.vPorts && typeof doc.vPorts.createDefaultEntries === 'function') {
			doc.vPorts.createDefaultEntries();
		}
	}
}
