import { useEffect, useState } from 'react';

import { useConfigContext } from '../../contexts/ConfigContext';
import { useLibrary } from '../../contexts/LibraryContext';

const LibraryTopbar = () => {
	const { libraryFilter, setLibraryFilter, titleSearch, setTitleSearch, hasConfigToggle, games } =
		useLibrary();
	const [playableGamesCount, setPlayableGamesCount] = useState();
	const { hasConfiguredEmulator } = useConfigContext();
	const countPlayableGames = async () => {
		if (!games || games.length === 0) return undefined;

		const results = await Promise.all(
			games
				.filter(Boolean) // exclude undefined entries
				.map((g) => hasConfiguredEmulator(g.path.split('.').at(-1))),
		);
		return results.filter(Boolean).length;
	};

	useEffect(() => {
		countPlayableGames().then(setPlayableGamesCount);
	}, [games, hasConfigToggle]);

	return (
		<div className="library-topbar">
			<div className="search-wrapper">
				<i className="bi bi-search" />
				<input
					value={titleSearch}
					onChange={(e) => setTitleSearch(e.target.value)}
					type="text"
					className="games-search"
					placeholder="Search your library..."
				/>
				{
					<i
						onClick={() => setTitleSearch('')}
						className={`bi bi-x ${titleSearch === '' && 'transparent'}`}
					></i>
				}
			</div>
			<div className="library-filters">
				<button
					className={`btn ${libraryFilter === 'all' ? 'btn-primary selected' : 'btn-ghost'}`}
					onClick={() => setLibraryFilter('all')}
				>
					All {playableGamesCount && `(${games.length})`}
				</button>
				<button
					className={`btn ${libraryFilter === 'playable' ? 'btn-primary selected' : 'btn-ghost'}`}
					onClick={() => setLibraryFilter('playable')}
				>
					Playable {playableGamesCount && `(${playableGamesCount})`}
				</button>
				<button
					className={`btn ${libraryFilter === 'needs_config' ? 'btn-primary selected' : 'btn-ghost'}`}
					onClick={() => setLibraryFilter('needs_config')}
				>
					Needs Configuration{' '}
					{playableGamesCount && `(${games.length - playableGamesCount})`}
				</button>
			</div>
		</div>
	);
};

export default LibraryTopbar;
