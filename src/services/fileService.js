import { dialog } from 'electron';
import ElectronStore from 'electron-store';
import path from 'path';

import withCache from '../caching.js';
import { createLogger } from '../logger.js';
import { metadataCache } from '../stores.js';
import { setEmulatorPath } from './configService.js';
import { getMetadata } from './metadataService.js';

const romStore = new ElectronStore();
const log = createLogger('File Service');
log.info('Store: ', romStore.path);

/* Get games and their associated metadata */
const getGames = async () => {
	// Get roms from store
	var roms = romStore.get('roms', []);
	if (!roms) {
		log.warn('Roms store returned undefiend');
		return [];
	}
	// add metadata
	roms = await Promise.all(
		roms.map(async (rom) => {
			const metadata = await withCache(metadataCache, 'metadata', rom, () =>
				getMetadata(rom),
			);
			log.debug(rom);
			log.debug(metadata);
			return {
				path: rom,
				...metadata,
			};
		}),
	);
	return roms;
};

/* Remove a game from the library by deleting its entry in the store */
const removeGame = async (toDeletePath) => {
	const normalized = path.normalize(toDeletePath);
	log.info('Removing ' + normalized);

	var roms = romStore.get('roms', []);
	if (!roms.includes(normalized)) return;

	roms = roms.filter((r) => r && path.normalize(r) !== normalized);
	romStore.set('roms', roms);
};

// TODO: Fix/reimplement.
// /* Opens dialog to select ROM folder */
// const selectRomFolder = async () => {
// 	const result = await dialog.showOpenDialog({
// 		title: 'Select ROM Folder',
// 		properties: ['openDirectory'],
// 	});
// 	setRomFolderPath(result.filePaths[0]);
// };

/* Opens file dialog to select an exe for the given emulator key */
const selectExe = async (emulatorName) => {
	const result = await dialog.showOpenDialog({
		title: `Select Executable (${emulatorName})`,
		properties: ['openFile', 'showHiddenFiles'],
		filters: [{ name: 'Executable', extensions: ['exe'] }],
	});
	if (!result.filePaths[0]) return;
	setEmulatorPath(emulatorName, result.filePaths[0]);
	return result.filePaths[0];
};

export { getGames, removeGame, romStore, selectExe };
