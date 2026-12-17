import { useState } from 'react';

import { useConfigContext } from '../../../contexts/ConfigContext';
import EmulatorNameAndIcon from '../../EmulatorNameAndIcon';
import EditSettingsWindow from './EditSettingsWindow';

const EmulatorsSettings = ({ resetEmulator, setEmulator, selectedEmulatorExePath }) => {
	const emulators = useConfigContext().getAllEmulators();
	const [selectedEmulator, setSelectedEmulator] = useState('Ares');

	return (
		<div className="emulators-settings">
			<div className="emulators-list">
				{emulators
					.filter((emulator) => emulator.name !== 'Rom Folder')
					.sort((a, b) => a.name.localeCompare(b.name))
					.map((emulator, key) => {
						return (
							<div
								key={key}
								className={
									'emulator-select-wrapper ' +
									(selectedEmulator === emulator.name
										? 'emulator-select-selected'
										: '')
								}
								onClick={() => setSelectedEmulator(emulator.name)}
							>
								<EmulatorNameAndIcon
									key={key}
									emulatorName={emulator.name}
									size={3.6}
								/>
							</div>
						);
					})}
			</div>
			<EditSettingsWindow
				selectedEmulator={selectedEmulator}
				ResetEmulator={resetEmulator}
				SetEmulator={setEmulator}
				SelectedEmulatorExePath={selectedEmulatorExePath}
			/>
		</div>
	);
};

export default EmulatorsSettings;
