// hooks/useGame.jsx
import { useEffect, useState } from 'react';

import { useConfigContext } from '../contexts/ConfigContext.jsx';
import { useLibrary } from '../contexts/LibraryContext';

const useGame = (romPath) => {
	const { games } = useLibrary();
	const [state, setState] = useState({
		game: {},
		loading: true,
		error: null,
	});
	const { getSupportedEmulatorsNames, getConfiguredEmulators } = useConfigContext();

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
			console.log(newState);
			setState(newState);
		};

		load();
	}, [romPath]);

	const isConfigured = (name) => {
		console.log(state.game?.configuredEmulators);
		console.log(name);
		return (
			state.game?.configuredEmulators.some((e) => e.toLowerCase() === name.toLowerCase()) ??
			false
		);
	};

	return { ...state, isConfigured };
};

export default useGame;
