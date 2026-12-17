import { createContext, useContext, useEffect, useState } from 'react';

// contexts/ConfigContext.jsx
const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
	const [config, setConfig] = useState({});

	const fetchConfig = async () => {
		console.log('Fetching Config');
		setConfig(await window.configService.getConfig());
	};

	// Names of supported emulators for a file extension
	const getSupportedEmulatorsNames = (fileExtension) => {
		if (!config || !config.fileFormats) return [];
		fileExtension = fileExtension.replace('.', '');
		if (!Object.hasOwn(config.fileFormats, fileExtension)) return [];
		const res = config.fileFormats[fileExtension] ?? [];
		// console.log(`Supported for ${fileExtension}`);
		// console.log(res);

		return res;
	};

	// Whether or not an emulator has been validly configured for the given file extension
	const hasConfiguredEmulator = (fileExtension) => {
		if (!config) return false;
		return getConfiguredEmulators(fileExtension).length > 0;
	};

	// Names of all the validly configured emulators for a file extension
	const getConfiguredEmulators = (fileExtension) => {
		if (!config) return [];
		const supportedNames = getSupportedEmulatorsNames(fileExtension);

		const supportedEmulators = getSupportedEmulatorsNames(fileExtension);
		if (supportedEmulators.length === 0) return false;

		const emulatorsConfig = Object.values(config.emulators);
		const res = emulatorsConfig
			.filter((e) => supportedNames.includes(e.name.toLowerCase()))
			.filter((e) => e.exePath);
		// console.log(`Configured emulators for ${fileExtension}`);
		// console.log(res);
		return res;
	};

	const isEmulatorConfigured = (emulatorName) => {
		// console.log(`Checking if ${emulatorName} is configured`);
		// console.log(Object.values(config.emulators));
		return Object.values(config.emulators).some(
			(emulator) =>
				emulator.exePath && emulator.name.toLowerCase() === emulatorName.toLowerCase(),
		);
	};

	useEffect(() => {
		fetchConfig();
	}, []);

	return (
		<ConfigContext.Provider
			value={{
				config,
				fetchConfig,
				getSupportedEmulatorsNames,
				getConfiguredEmulators,
				hasConfiguredEmulator,
				isEmulatorConfigured,
			}}
		>
			{children}
		</ConfigContext.Provider>
	);
}

export const useConfigContext = () => useContext(ConfigContext);
