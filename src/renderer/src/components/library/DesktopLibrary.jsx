import { useEffect } from 'react';

import { useLibrary } from '../../contexts/LibraryContext';
import GameCard from '../GameCard';
import LibraryTopbar from './LibraryTopbar';

function DesktopLibrary() {
	const { games, fetchGames } = useLibrary();

	useEffect(() => {
		fetchGames();
	}, []);

	return (
		<>
			<div className="library">
				<div className="bg-dots"></div>
				<LibraryTopbar />
				<div className="game-card-grid">
					{games.map((game, index) => (
						<GameCard key={index} game={game} size={1.4} />
					))}
				</div>
			</div>
		</>
	);
}

export default DesktopLibrary;
