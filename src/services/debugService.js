import { shell } from 'electron';

import { createLogger, logPath } from '../logger.js';
import { romStore } from './fileService.js';
import { metadataCache } from './metadataService.js';

const log = createLogger('Debug Service');
const clearCache = (key) => {
	log.info('clearing ' + key);
	if (key === 'metadata') {
		metadataCache.delete('metadata');
	} else if (key === 'gameLists') {
		metadataCache.delete('gameLists');
	}
};

const clearRoms = () => {
	log.info('clearing roms');
	romStore.delete('roms');
};

const openLogFile = async () => {
	// Open with the OS default application for that file type
	const error = await shell.openPath(logPath);
	if (error) {
		// openPath resolves to an error string; empty string means success
		console.error('Failed to open:', error);
	}
};

export { clearCache, clearRoms, openLogFile };
