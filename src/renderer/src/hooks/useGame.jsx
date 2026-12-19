// hooks/useGame.jsx
import { useEffect, useState } from 'react';

import { useConfigContext } from '../contexts/ConfigContext.jsx';
import { useLibrary } from '../contexts/LibraryContext';

const useGame = (romPath) => {
	const { games } = useLibrary();
	const [state, setState] = useState({
		game: {},
		loading: true,
	});
	const { getSupportedEmulatorsNames, getConfiguredEmulators, isEmulatorConfigured } =
		useConfigContext();

	useEffect(() => {
		if (!romPath) return;

		const load = () => {
			const game = games.find((g) => g.path === romPath);
			const fileExtension = romPath.split('.').at(-1);

			const supported = getSupportedEmulatorsNames(fileExtension);
			const configured = getConfiguredEmulators(fileExtension);
			let configuredEmulatorNames = configured.map((x) => x.name);
			const sorted = supported.sort(
				(a, b) =>
					configured.some((x) => x.name === b) - configured.some((x) => x.name === a),
			);
			const newState = {
				game: {
					...game,
					fileExtension,
					supportedEmulators: sorted,
					configuredEmulators: configuredEmulatorNames,
				},
				loading: false,
				error: null,
			};
			setState(newState);
		};

		load();
	}, [romPath]);

	const isConfigured = (name) => isEmulatorConfigured(name);

	return { ...state, isConfigured };
};

export default useGame;
