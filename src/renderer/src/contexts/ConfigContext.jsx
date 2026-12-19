import { createContext, useCallback, useContext, useEffect, useState } from 'react';

// contexts/ConfigContext.jsx
const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
	const [config, setConfig] = useState(null);
	const [error, setError] = useState(null);

	// Fetches and returns; does not set state itself
	const fetchConfig = useCallback(() => window.configService.getConfig(), []);

	// Public refresh for consumers
	const refreshConfig = useCallback(async () => {
		setConfig(await fetchConfig());
	}, [fetchConfig]);

	useEffect(() => {
		let cancelled = false;
		fetchConfig()
			.then((c) => {
				if (!cancelled) setConfig(c);
			})
			.catch((e) => {
				if (!cancelled) setError(e);
			});
		return () => {
			cancelled = true;
		};
	}, [fetchConfig]);

	// Names of supported emulators for a file extension
	const getSupportedEmulatorsNames = useCallback(
		(fileExtension) => {
			fileExtension = fileExtension.replace('.', '');
			if (!Object.hasOwn(config.fileFormats, fileExtension)) return [];
			const res = config.fileFormats[fileExtension] ?? [];
			return res;
		},
		[config?.emulators, config?.fileFormats],
	);

	// Names of all the validly configured emulators for a file extension
	const getConfiguredEmulators = useCallback(
		(fileExtension) => {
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
		},
		[getSupportedEmulatorsNames, config?.emulators],
	);

	// Whether or not an emulator has been validly configured for the given file extension
	const hasConfiguredEmulator = useCallback(
		(fileExtension) => {
			return getConfiguredEmulators(fileExtension).length > 0;
		},
		[getConfiguredEmulators],
	);

	const getEmulatorExePath = useCallback(
		(emulatorName) => {
			if (!Object.keys(config.emulators).includes(emulatorName.toLowerCase())) {
				throw new Error(
					`Cannot get emulator exe path for non-configured emulator ${emulatorName}`,
				);
			}
			return Object.values(config.emulators).find(
				(e) => emulatorName.toLowerCase() === e.name.toLowerCase(),
			).exePath;
		},
		[config?.emulators],
	);

	const isEmulatorConfigured = useCallback(
		(emulatorName) => {
			return Boolean(getEmulatorExePath(emulatorName));
		},
		[getEmulatorExePath],
	);

	const getAllEmulatorNames = useCallback(() => {
		return Object.values(config.emulators)
			.map((e) => e.name)
			.sort((a, b) => a.localeCompare(b));
	}, [config?.emulators]);

	const getAllEmulators = useCallback(() => {
		return Object.values(config.emulators);
	}, [config?.emulators]);

	if (error) throw error; // surfaces to the nearest error boundary
	if (!config) return; // Don't render anything until config has loaded
	const emulatorsToSystemNames = config.emulatorsToSystemNames;
	const emulatorKeysToEmulatorNames = Object.fromEntries(
		Object.entries(config.emulators).map(([key, emu]) => [key, emu.name]),
	);

	return (
		<ConfigContext.Provider
			value={{
				refreshConfig,
				getSupportedEmulatorsNames,
				getConfiguredEmulators,
				getEmulatorExePath,
				getAllEmulatorNames,
				getAllEmulators,
				hasConfiguredEmulator,
				isEmulatorConfigured,
				emulatorsToSystemNames,
				emulatorKeysToEmulatorNames,
			}}
		>
			{children}
		</ConfigContext.Provider>
	);
}

export const useConfigContext = () => useContext(ConfigContext);
