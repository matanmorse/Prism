import { useMemo } from 'react';

import { useConfigContext } from '../contexts/ConfigContext';
import { useLibrary } from '../contexts/LibraryContext';

const useGame = (romPath) => {
	const { games } = useLibrary();
	const { getSupportedEmulatorsNames, getConfiguredEmulators, isEmulatorConfigured } =
		useConfigContext();

	const game = useMemo(() => {
		const found = games.find((g) => g.path === romPath);
		if (!found) return null;

		const fileExtension = romPath.split('.').at(-1);
		const configured = getConfiguredEmulators(fileExtension).map((x) => x.name);
		// copy before sorting: Array.prototype.sort mutates in place
		const supported = [...getSupportedEmulatorsNames(fileExtension)].sort(
			(a, b) => configured.includes(b) - configured.includes(a),
		);

		return {
			...found,
			fileExtension,
			supportedEmulators: supported,
			configuredEmulators: configured,
		};
	}, [romPath, games, getSupportedEmulatorsNames, getConfiguredEmulators]);

	return { game, loading: game === null, isConfigured: isEmulatorConfigured };
};

export default useGame;
