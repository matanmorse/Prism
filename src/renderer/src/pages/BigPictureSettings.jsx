import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FocusContext, setFocus } from '@noriginmedia/norigin-spatial-navigation';
import { Settings } from 'lucide-react';

import FocusButton from '../components/focus/FocusButton';
import { useConfigContext } from '../contexts/ConfigContext';
import useFocus from '../hooks/useFocus';

const BigPictureSettings = () => {
	const { ref, focusKey } = useFocus({ focusKey: 'SETTINGS_ROOT' });
	const { refreshConfig } = useConfigContext();
	const navigate = useNavigate();
	useEffect(() => {
		const handleKeyDown = (e) => {
			if (e.key === 'Escape') navigate('/');
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, []);

	useEffect(() => {
		setFocus('open-log');
	}, []);

	return (
		<>
			<FocusContext.Provider value={focusKey}>
				<div className="bg-dots"></div>
				<div className="background" ref={ref}>
					<div className="big-picture-settings">
						<div className="settings-title">
							<Settings size={35} />
							<h1>Settings</h1>
						</div>
						<hr />
						<div className="library-settings-content">
							<div className="library-settings-actions">
								<label>Debug</label>
								<div className="button-group">
									<FocusButton
										focusKey={'open-log'}
										type="primary"
										onClick={() => window.debugService.openLogFile()}
									>
										Open Log
									</FocusButton>
								</div>
							</div>
							<div className="library-settings-actions">
								<label>Test API Throughput/Rate Limiters</label>
								<div className="button-group">
									<FocusButton
										type="primary"
										onClick={() => window.debugService.testSpamIGDB()}
									>
										Spam IGDB
									</FocusButton>
									<FocusButton
										type="primary"
										onClick={() => window.debugService.testSpamSGDB()}
									>
										Spam SGDB
									</FocusButton>
									<FocusButton
										type="primary"
										onClick={() => window.debugService.testSpamRAAPI()}
									>
										Spam RAAPI
									</FocusButton>
								</div>
							</div>
							<div className="library-settings-actions">
								<label style={{ color: '#ff8c97' }}>Danger Zone</label>
								<div className="button-group">
									<FocusButton
										type="primary"
										onClick={() => {
											window.debugService.clearCache('gameLists');
											window.debugService.clearCache('metadata');
										}}
									>
										Clear game metadata
									</FocusButton>
									<FocusButton
										type="primary"
										onClick={() => {
											window.debugService.resetAllEmulators();
											refreshConfig();
										}}
									>
										Reset emulator configuration
									</FocusButton>
									<FocusButton
										type="primary"
										onClick={() => {
											window.debugService.clearRoms();
										}}
									>
										Remove all games
									</FocusButton>
								</div>
							</div>
						</div>
					</div>
				</div>
			</FocusContext.Provider>
		</>
	);
};

export default BigPictureSettings;
