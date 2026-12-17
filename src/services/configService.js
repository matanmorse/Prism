import { app } from 'electron';
import Store from 'electron-store';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { buildIndexes } from '../helpers/configHelper.js';
import { createLogger } from '../logger.js';
import { metadataCache } from '../stores.js';

const log = createLogger('Config Service');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configRootPath = path.resolve(__dirname, '../../', 'config.json');
const config = JSON.parse(readFileSync(configRootPath, 'utf-8'));

const newConfigRootPath = path.resolve(__dirname, '../../', 'new_config.json');
let newConfig = JSON.parse(readFileSync(newConfigRootPath, 'utf-8'));
newConfig = { ...newConfig, ...buildIndexes(newConfig) };
log.debug(newConfig);

const isDev = () => process.env.NODE_ENVIRONMENT === 'Development';

/* Dynamically load locations of helper exes from bundle/local */
const sevenZipPath = !app.isPackaged
	? path.join(import.meta.dirname, '../../', 'node_modules', '7zip-bin', 'win', 'x64', '7za.exe')
	: path.join(process.resourcesPath, '7za.exe');

const raHasherPath = !app.isPackaged
	? path.join(import.meta.dirname, '..', 'resources', 'RAHasher.exe')
	: path.join(process.resourcesPath, 'RAHasher.exe');

const getEmulatorPath = (name) => settingsStore.get(`${name}-exe-path`);
const getRomFolderPath = () => settingsStore.get('romfolder-path');

var settingsDir = '';

app.whenReady().then(() => {
	settingsDir = path.join(app.getPath('userData'), 'settings');
});

const resetSettings = (emulatorName) => {
	resetEmulatorPath(emulatorName);
};

/* Whether the user has configured an path for all supported emulators and ROM folder*/
const hasSettings = () => {
	return {
		citra: hasEmulator('Citra'),
		melonds: hasEmulator('MelonDS'),
		romFolder: !(getRomFolderPath() === '' || getRomFolderPath() == undefined),
	};
};

/* Whether the user has configured a path for the given emulator key*/
const hasEmulator = (name) => {
	const emulatorPath = settingsStore.get(`${name}-exe-path`);
	return !(emulatorPath == undefined);
	// return !(getEmulatorPath(`${name}-exe-path`) === '' || getEmulatorPath(`${name}-exe-path`) == undefined)
};

const settingsStore = new Store({
	name: 'settings',
	cwd: settingsDir,
});

const setEmulatorPath = (name, path) => {
	log.debug(`setting ${name} to ${path}`);
	settingsStore.set(`${name}-exe-path`, path);
};

const resetEmulatorPath = (name) => {
	log.debug(`resetting path for emulator ${name}`);
	settingsStore.delete(`${name}-exe-path`);
};

const setRomFolderPath = (value) => {
	log.debug(`setting rom folder path to ${value}`);
	settingsStore.set('romfolder-path', value);
};

const resetRomFolderPath = () => {
	log.debug('resetting rom folder path');
	settingsStore.delete('romfolder-path');
};

const getEmulatorsConfig = () => {
	var emulators = Object.values(newConfig.emulators);

	/* Add paths of emulators, if they exist */
	for (const emulator of emulators) {
		emulator.exePath = getEmulatorPath(emulator.name);
	}

	return emulators;
};

const getSupportedEmulators = (fileFormat) => {
	const res = newConfig.fileFormats[fileFormat.replace('.', '')] ?? [];
	return res;
};

/* When multiple emulators support a single format, remember which one to use in metadata store */
const setPreferredEmulator = (romPath, emulatorName) => {
	log.info('Setting preferred emulator for ', romPath, 'to', emulatorName);
	const metadata = metadataCache.get('metadata', {});
	metadata[romPath] = { ...metadata[romPath], preferred_emulator: emulatorName };
	metadataCache.set('metadata', metadata);
};
const getPreferredEmulator = (romPath) => {
	const metadata = metadataCache.get('metadata', undefined);
	if (!romPath || !metadata) return;
	return metadata[romPath].preferred_emulator;
};

export {
	getEmulatorPath,
	getEmulatorsConfig,
	getPreferredEmulator,
	getRomFolderPath,
	getSupportedEmulators,
	hasEmulator,
	hasSettings,
	isDev,
	raHasherPath,
	resetRomFolderPath,
	resetSettings,
	setEmulatorPath,
	setPreferredEmulator,
	setRomFolderPath,
	sevenZipPath,
};

export default config;
