import { createContext, useContext, useEffect, useState } from 'react';

// contexts/ConfigContext.jsx
const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
	const [config, setConfig] = useState({});

	const fetchConfig = async () => {
		setConfig(await window.configService.getConfig());
	};

	// Names of supported emulators for a file extension
	const getSupportedEmulatorsNames = (fileExtension) => {
		fileExtension = fileExtension.replace('.', '');

		const res = config.fileFormats[fileExtension] ?? [];
		// console.log(`Supported for ${fileExtension}`);
		// console.log(res);

		return res;
	};

	// Whether or not an emulator has been validly configured for the given file extension
	const hasConfiguredEmulator = (fileExtension) => {
		return getConfiguredEmulators(fileExtension).length > 0;
	};

	// Names of all the validly configured emulators for a file extension
	const getConfiguredEmulators = (fileExtension) => {
		const supportedNames = getSupportedEmulatorsNames(fileExtension);

		const supportedEmulators = getSupportedEmulatorsNames(fileExtension);
		if (supportedEmulators.length === 0) return false;

		const emulatorsConfig = Object.values(config.emulators);
		return emulatorsConfig
			.filter((e) => supportedNames.includes(e.name.toLowerCase()))
			.filter((e) => e.exePath);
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
			}}
		>
			{children}
		</ConfigContext.Provider>
	);
}

export const useConfigContext = () => useContext(ConfigContext);
