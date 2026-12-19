import { config } from 'dotenv';
import { shell } from 'electron';

import { createLogger, logPath } from '../logger.js';
import { metadataCache } from '../stores.js';
import { setEmulatorPath } from './configService.js';
import { romStore } from './fileService.js';
import { metadataClient } from './metadataService.js';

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

const spamIGDB = async () => {
	log.debug('Sending 20 concurrent requests to IGDB');
	const promises = [];
	for (let i = 0; i < 20; i++) {
		promises.push(metadataClient.post('/metadata/igdb', { title: 'Breath of the Wild' }));
	}
	const responses = await Promise.all(promises);
	log.info(responses.map((res) => res.status));
};

const spamSGDB = async () => {
	log.debug('Sending 20 concurrent requests to SGDB');
	const promises = [];
	for (let i = 0; i < 20; i++) {
		promises.push(metadataClient.post('/metadata/coverart', { title: 'Breath of the Wild' }));
	}
	const responses = await Promise.all(promises);
	log.info(responses.map((res) => res.status));
};

const spamRAAPI = async () => {
	log.debug('Sending 20 concurrent requests to RAAPI');
	const promises = [];
	for (let i = 0; i < 20; i++) {
		promises.push(metadataClient.post('/metadata/gamelists', { systemIds: [1, 20, 30, 40] }));
	}
	const responses = await Promise.all(promises);
	log.info(responses.map((res) => res.status));
};

const resetAllEmulators = () => {
	log.debug('Resetting all emulators');
	Object.keys(config.emulators).map((emuKey) => setEmulatorPath(emuKey, undefined));
};

export { clearCache, clearRoms, openLogFile, resetAllEmulators, spamIGDB, spamRAAPI, spamSGDB };
