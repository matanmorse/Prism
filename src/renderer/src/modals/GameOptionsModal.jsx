import { useEffect, useState } from 'react';
import { FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import { Rocket, Save, Undo, X } from 'lucide-react';

import EmulatorNameAndIcon from '../components/EmulatorNameAndIcon';
import FocusButton from '../components/focus/FocusButton.jsx';
import { useConfigContext } from '../contexts/ConfigContext.jsx';
import { useLibrary } from '../contexts/LibraryContext.jsx';
import { useModal } from '../contexts/ModalContext.jsx';
import useFocus from '../hooks/useFocus.jsx';
import useGame from '../hooks/useGame.jsx';

const EmulatorSelectOption = ({ name, setSelected, selected, isConfigured, isPreferred }) => {
	const normalName = name;
	name = name.toLowerCase();

	const { focused, ref } = useFocus({
		focusKey: name,
		focusable: isConfigured(name),
		onEnterPress: () => setSelected(name),
	});

	return (
		<div
			ref={ref}
			className={`emulator-option-wrapper ${selected === name && 'selected'} focusable ${focused ? 'focused' : ''} ${!isConfigured(name) && 'disabled'}`}
			onClick={() => setSelected(name.toLowerCase())}
			style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
		>
			<EmulatorNameAndIcon emulatorName={normalName} size={6} vertical={true} />
			{!isConfigured(name) ? (
				<span className="pill pill-danger">Not Configured</span>
			) : isPreferred ? (
				<span className="pill pill-primary">Preferred</span>
			) : (
				<span className="pill pill-success">Configured</span>
			)}
		</div>
	);
};

/* Modal prompting user to select an emulator to launch a game with */
const GameOptionsModal = ({ romPath, onConfirm }) => {
	const { game, loading, isConfigured } = useGame(romPath);
	const [selected, setSelected] = useState(game?.preferred_emulator || undefined);
	const { setInGame, fetchGames } = useLibrary();
	const { emulatorKeysToEmulatorNames } = useConfigContext();
	const { focusKey, focusSelf, ref } = useFocus({ focusKey: 'GAME_OPTIONS_MODAL' });
	const { hideModal } = useModal();

	const needsToSelectEmulator =
		game.configuredEmulators.length > 1 && !selected && !game.preferred_emulator;
	console.log(needsToSelectEmulator);
	const handleLaunchPressed = async () => {
		setInGame(true);
		try {
			await window.launchGameService.launchGame(romPath, selected);
			// If the game successfully launched, set it as preferred.
			await onConfirm(selected);
		} catch {
			setInGame(false);
		}
	};

	const handleResetEmulatorPressed = async () => {
		await window.configService.resetPreferredEmulator(romPath);
		await fetchGames();
	};

	const handleRemoveGamePressed = async () => {
		await window.fileService.removeGame(romPath);
		await fetchGames();
		hideModal();
	};

	useEffect(() => {
		setSelected(game?.preferred_emulator ?? '');
	}, [game]);

	useEffect(() => {
		focusSelf();
	}, [loading]);

	useEffect(() => {
		const handler = () => setInGame(false);
		const wrapper = window.ipcRenderer.on(`${romPath}-in-game`, handler);
		return () => window.ipcRenderer.off(`${romPath}-in-game`, wrapper);
	}, []);

	if (loading)
		return (
			<FocusContext.Provider value={focusKey}>
				<div ref={ref}></div>
			</FocusContext.Provider>
		);
	return (
		<FocusContext.Provider value={focusKey}>
			<div className="background">
				<div className="bg-dots"></div>
				<div className="select-emulator-modal" ref={ref}>
					<div className="modal-header">
						<div className="img-wrapper">
							<img
								src={
									typeof game.coverArt === 'string'
										? game.coverArt
										: '../../static/images/placeholder.jpg'
								}
							/>
						</div>
						<div className="header-right">
							<div className="title-wrapper">
								<h2 className="header-noweight modal-title">
									{game.name || 'No Title Found'}
								</h2>
								<FocusButton
									type={'success'}
									disabled={
										game.configuredEmulators.length < 1 || needsToSelectEmulator
									}
									focusable={
										game.configuredEmulators.length > 0 &&
										!needsToSelectEmulator
									}
									onClick={handleLaunchPressed}
								>
									<Rocket /> Launch
								</FocusButton>
							</div>
							<p className="text-info">{game.path.split('\\').at(-1)}</p>

							<div className="pills pills-horizontal">
								{game.configuredEmulators.length > 0 ? (
									<span className="pill pill-success">Playable</span>
								) : (
									<span className="pill pill-danger">No Emulator Configured</span>
								)}
								<span className="pill pill-neutral">
									Last Played: 2d ago (TODO)
								</span>
							</div>
						</div>
					</div>
					<hr />

					<label>Preferred Emulator: </label>
					<div className="emulator-options">
						{game.supportedEmulators.map((e, key) => (
							<EmulatorSelectOption
								key={key}
								name={emulatorKeysToEmulatorNames[e]}
								setSelected={setSelected}
								selected={selected}
								isConfigured={isConfigured}
								isPreferred={game.preferred_emulator === e.toLowerCase()}
							/>
						))}
					</div>
					<hr />

					<div className="emulator-exe">
						<label>File Path</label>
						<div className="exe-path-wrapper">
							<div className="exe-path">{game.path}</div>
						</div>
					</div>
					<hr />
					<label>Actions</label>
					<div className="button-group">
						<div>
							<FocusButton type={'ghost'} onClick={handleResetEmulatorPressed}>
								<Undo />
								Reset Preferred Emulator
							</FocusButton>
							<FocusButton type={'danger'} onClick={handleRemoveGamePressed}>
								{' '}
								<X /> Remove From Library
							</FocusButton>
						</div>
						<FocusButton
							icon={<Save />}
							focusable={!(selected === '')}
							disabled={selected === ''}
							type={'success'}
							onClick={() => onConfirm(selected)}
							focusKey={'SAVE_BUTTON'}
						>
							{' '}
							Save{' '}
						</FocusButton>
					</div>
				</div>
			</div>
		</FocusContext.Provider>
	);
};

export default GameOptionsModal;
