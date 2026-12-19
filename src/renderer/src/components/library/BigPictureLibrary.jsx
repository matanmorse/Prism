import { useEffect, useRef } from 'react';
import { FocusContext } from '@noriginmedia/norigin-spatial-navigation-react';

import { useLibrary } from '../../contexts/LibraryContext';
import useFocus from '../../hooks/useFocus';
import useSmoothScrollX from '../../hooks/useSmoothScroll';
import BigPictureBottombar from '../big_picture/BigPictureBottombar';
import BigPictureTopbar from '../big_picture/BigPictureTopbar';
import GameCard from '../GameCard';

import '../../styles/big_picture/BigPictureLibrary.css';

const BigPictureLibrary = () => {
	const { games, fetchGames } = useLibrary();
	const { ref, focusKey, focusSelf } = useFocus({
		focusKey: 'LIBRARY_CAROUSEL',
	});
	const scrollRef = useRef(null);
	const scrollToCard = useSmoothScrollX(scrollRef);

	useEffect(() => {
		let cancelled = false;
		focusSelf();
		(async () => {
			try {
				await fetchGames();
			} catch (err) {
				if (!cancelled) throw err;
			}
		})();

		return () => {
			cancelled = true;
		};
	}, []);

	useEffect(() => {
		if (games.length > 0) focusSelf();
	}, [games.length]);

	return (
		<>
			<div className="bg-dots"></div>
			<div className="big-picture-library" ref={scrollRef}>
				<BigPictureTopbar />
				<FocusContext.Provider value={focusKey}>
					<div className="games-carousel" ref={ref}>
						{games.map((game) => (
							<GameCard
								key={game.path}
								game={game}
								size={2}
								scrollToCard={scrollToCard}
							/>
						))}
					</div>
				</FocusContext.Provider>

				<BigPictureBottombar />
			</div>
		</>
	);
};

export default BigPictureLibrary;
