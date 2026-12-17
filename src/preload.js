const { contextBridge, ipcRenderer } = require('electron');

const invoke = async (channel, ...args) => {
	const result = await ipcRenderer.invoke(channel, ...args);
	if (result?.error) {
		throw { message: result.error, stack: result.stack };
	}
	return result?.data;
};

contextBridge.exposeInMainWorld('versions', {
	node: () => process.versions.node,
	chrome: () => process.versions.chrome,
	electron: () => process.versions.electron,
	ping: () => invoke('ping'),
});

contextBridge.exposeInMainWorld('fileService', {
	readFiles: () => invoke('readFiles'),
	selectExe: async (emulatorName) => await invoke('select-exe', emulatorName),
	selectRomFolder: async () => invoke('select-rom-folder'),
	getGames: async () => await invoke('get-games'),
	removeGame: (toDeletePath) => invoke('remove-game', toDeletePath),
});

contextBridge.exposeInMainWorld('configService', {
	getConfig: () => invoke('get-config'),
	hasSettings: () => invoke('has-settings'),
	resetSettings: (emulatorName) => invoke('reset-settings', emulatorName),
	resetRomFolder: () => invoke('reset-romfolder'),
	getEmulatorsConfig: () => invoke('get-emulators-config'),
	getSupportedEmulators: (fileFormat) => invoke('get-supported-emulators', fileFormat),
	setPreferredEmulator: (romPath, emulatorName) =>
		invoke('set-preferred-emulator', romPath, emulatorName),
});

contextBridge.exposeInMainWorld('windowService', {
	close: () => invoke('window-close'),
	maximize: () => invoke('window-maximize'),
	minimize: () => invoke('window-minimize'),
});

contextBridge.exposeInMainWorld('launchGameService', {
	launchGame: async (romPath, emulator, remember) =>
		invoke('launchGame', romPath, emulator, remember),
});

contextBridge.exposeInMainWorld('autoInstallService', {
	autoInstallAndConfigure: (emulatorName) => invoke('autoInstallAndConfigure', emulatorName),
});

contextBridge.exposeInMainWorld('scanService', {
	doRomAutoScan: () => invoke('do-rom-auto-scan'),
	doEmulatorAutoScan: (emulatorName) => invoke('do-emulator-auto-scan', emulatorName),
});

contextBridge.exposeInMainWorld('debugService', {
	clearCache: (key) => invoke('clear-cache', key),
	clearRoms: () => invoke('clear-roms'),
	openLogFile: () => invoke('open-log'),
	testSpamIGDB: () => invoke('test-spam-igdb'),
	testSpamSGDB: () => invoke('test-spam-sgdb'),
	testSpamRAAPI: () => invoke('test-spam-raapi'),
});

contextBridge.exposeInMainWorld('ipcRenderer', {
	on: (channel, callback) => {
		const wrapper = (event, ...args) => callback(...args);
		ipcRenderer.on(channel, wrapper);
		return wrapper; // return so the caller can remove it
	},
	off: (channel, wrapper) => ipcRenderer.off(channel, wrapper),
	invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
});
