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

const newConfigRootPath = path.resolve(__dirname, '../../', 'config.json');
let config = JSON.parse(readFileSync(newConfigRootPath, 'utf-8'));
config = { ...config, ...buildIndexes(config) };

const isDev = () => process.env.NODE_ENVIRONMENT === 'Development';

/* Dynamically load locations of helper exes from bundle/local */
const sevenZipPath = !app.isPackaged
	? path.join(import.meta.dirname, '../../', 'node_modules', '7zip-bin', 'win', 'x64', '7za.exe')
	: path.join(process.resourcesPath, '7za.exe');

const raHasherPath = !app.isPackaged
	? path.join(import.meta.dirname, '..', 'resources', 'RAHasher.exe')
	: path.join(process.resourcesPath, 'RAHasher.exe');

const getEmulatorPath = (name) => settingsStore.get(`${name.toLowerCase()}-exe-path`);

var settingsDir = '';

app.whenReady().then(() => {
	settingsDir = path.join(app.getPath('userData'), 'settings');
});

/* Gets the full config object. this includes static configurations like supported emulators, 
	RAAPI info, etc. as well as dynamic configurations like exe paths and user preferences. */
const getConfig = () => {
	const configCopy = structuredClone(config);
	for (const key of Object.keys(configCopy.emulators)) {
		configCopy.emulators[key].exePath = getEmulatorPath(key);
	}
	return configCopy;
};

// Store for configurable emulator exe paths
export const settingsStore = new Store({
	name: 'settings',
	cwd: settingsDir,
});

const setEmulatorPath = (name, path) => {
	log.debug(`setting ${name.toLowerCase()} to ${path}`);
	settingsStore.set(`${name.toLowerCase()}-exe-path`, path);
};

const resetSettings = (emulatorName) => {
	resetEmulatorPath(emulatorName.toLowerCase());
};

const resetEmulatorPath = (name) => {
	log.debug(`resetting path for emulator ${name}`);
	settingsStore.delete(`${name.toLowerCase()}-exe-path`);
};

const hasEmulator = (name) => {
	const emulatorPath = settingsStore.get(`${name.toLowerCase()}-exe-path`);
	return !(emulatorPath == undefined);
};

/* When multiple emulators support a single format, remember which one to use in metadata store */
const setPreferredEmulator = (romPath, emulatorName) => {
	log.info('Setting preferred emulator for ', romPath, 'to', emulatorName);
	const metadata = metadataCache.get('metadata', {});
	metadata[romPath] = { ...metadata[romPath], preferred_emulator: emulatorName || undefined };
	metadataCache.set('metadata', metadata);
};

const resetPreferredEmulator = (romPath) => setPreferredEmulator(romPath, undefined);

const getPreferredEmulator = (romPath) => {
	const metadata = metadataCache.get('metadata', undefined);
	if (!romPath || !metadata) return;
	log.debug(
		`Preferred emulator for ${romPath} retrieved: ${metadata[romPath].preferred_emulator}`,
	);
	return metadata[romPath].preferred_emulator;
};

export {
	config,
	getConfig,
	getEmulatorPath,
	getPreferredEmulator,
	hasEmulator,
	isDev,
	raHasherPath,
	resetPreferredEmulator,
	resetSettings,
	setEmulatorPath,
	setPreferredEmulator,
	sevenZipPath,
};
