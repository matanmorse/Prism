import { useState } from 'react';
import { FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import { Gamepad2 } from 'lucide-react';

import BigPictureSettingsContent from '../components/big_picture/big_picture_emulator_settings/BigPictureSettingsContent';
import BigPictureSettingsSidebar from '../components/big_picture/big_picture_emulator_settings/BigPictureSettingsSidebar';
import { useConfigContext } from '../contexts/ConfigContext';
import useFocus from '../hooks/useFocus';

import '../styles/big_picture/BigPictureEmulatorSettings.css';

export default function BigPictureEmulatorSettings() {
	const { focusKey, ref } = useFocus({ focusKey: 'EMULATOR_SETTINGS_ROOT' });
	const { getAllEmulatorNames } = useConfigContext();
	const allEmulatorNames = getAllEmulatorNames();
	const [selected, setSelected] = useState(allEmulatorNames[0]);

	return (
		<FocusContext.Provider value={focusKey}>
			<div className="bg-dots"></div>
			<div className="background">
				<div className="big-picture-settings" ref={ref}>
					<div className="settings-title">
						<Gamepad2 size={35} />
						<h1>Emulator Settings</h1>
					</div>
					<hr />
					<div className="sidebar-content-wrapper">
						<BigPictureSettingsSidebar selected={selected} setSelected={setSelected} />
						<div className="settings-content">
							<BigPictureSettingsContent selected={selected} />
						</div>
					</div>
				</div>
			</div>
		</FocusContext.Provider>
	);
}
