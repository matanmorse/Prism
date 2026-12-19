import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import { LibrarySquare, ScanSearch } from 'lucide-react';

import FocusProgressButton from '../components/focus/FocusProgressButton';
import { useLibrary } from '../contexts/LibraryContext';
import { useModal } from '../contexts/ModalContext';
import useFocus from '../hooks/useFocus';
import GameOptionsModal from '../modals/GameOptionsModal';

const GameInfoRow = ({ game, setAboveFoucsedRowFocusKey }) => {
	const { showModal } = useModal();
	const { fetchGames, games } = useLibrary();
	const openGameSettingsModal = async () => {
		showModal(
			<GameOptionsModal
				romPath={game.path}
				onConfirm={async (selected) => {
					await window.configService.setPreferredEmulator(game.path, selected);
					fetchGames();
				}}
			/>,
		);
	};
	const { ref, focused } = useFocus({
		focusKey: `${game.path}-option-row`,
		onFocus: () => {
			const thisIndex = games.findIndex((g) => g.path === game.path);
			console.log(thisIndex);
			if (thisIndex !== 0) {
				setAboveFoucsedRowFocusKey(`${games[thisIndex - 1].path}-option-row`);
			} else if (thisIndex === 0 && games.length > 1) {
				setAboveFoucsedRowFocusKey(`${games[1].path}-option-row`);
			} else {
				setAboveFoucsedRowFocusKey(undefined);
			}
			ref.current.scrollIntoView({
				behavior: 'smooth',
				block: 'nearest',
			});
		},
		onEnterPress: openGameSettingsModal,
	});

	return (
		<>
			<div
				className={`game-info-row focusable ${focused ? 'focused' : ''}`}
				onClick={openGameSettingsModal}
				ref={ref}
			>
				<div className="img-wrapper">
					<img
						src={
							typeof game.coverArt === 'string'
								? game.coverArt
								: '../../static/images/placeholder.jpg'
						}
					/>
				</div>
				<div className="game-info">
					<p className="game-title">{game.name || 'No Title Found'}</p>
					<p className="text-footnote">{game.path.split('\\').at(-1)}</p>
				</div>
			</div>
			<hr />
		</>
	);
};

export default function BigPictureLibrarySettings() {
	const { fetchGames, games } = useLibrary();
	const [aboveFocusedRowFocusKey, setAboveFoucsedRowFocusKey] = useState(
		`${games[0]?.path}-option-row`,
	);

	const { ref, focusKey, focusSelf } = useFocus({
		focusKey: 'LIBRARY_SETTINGS_ROOT',
		preferredChildFocusKey: aboveFocusedRowFocusKey,
	});
	const navigate = useNavigate();
	const { hasModal } = useModal();

	useEffect(() => {
		console.log(aboveFocusedRowFocusKey);
	}, [aboveFocusedRowFocusKey]);
	const handleKeyDown = useCallback(
		(e) => {
			if (e.key !== 'Escape' || hasModal) return;
			navigate('/');
		},
		[hasModal, navigate],
	);

	useEffect(() => {
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [handleKeyDown]);

	useEffect(() => {
		fetchGames();
		focusSelf();
	}, []);

	const DoAutoScan = async () => {
		await window.scanService.doRomAutoScan();
		fetchGames();
	};

	return (
		<FocusContext.Provider value={focusKey}>
			<div className="bg-dots"></div>
			<div className="background" ref={ref}>
				<div className="big-picture-settings">
					<div className="settings-title">
						<LibrarySquare size={35} />
						<h1>Library</h1>
					</div>
					<hr />
					<div className="library-settings-content">
						<div className="library-settings-actions">
							<label>Actions</label>
							<div className="button-group">
								<FocusProgressButton type={'primary'} onClick={DoAutoScan}>
									<ScanSearch /> Find Games
								</FocusProgressButton>
							</div>
						</div>
						<label className="games-label">
							Games <span className="text-footnote">({games.length})</span>
						</label>
						<hr />
						<div className="games-table">
							{games.map((game) => (
								<GameInfoRow
									game={game}
									key={game.path}
									setAboveFoucsedRowFocusKey={setAboveFoucsedRowFocusKey}
								/>
							))}
						</div>
					</div>
				</div>
			</div>
		</FocusContext.Provider>
	);
}
