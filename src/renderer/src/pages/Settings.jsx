import { useState } from 'react';
import { useEffect } from 'react';

import SettingsSidebar from '../components/settings/SettingsSidebar';
import SettingsWindow from '../components/settings/SettingsWindow';
import { useModal } from '../contexts/ModalContext';
import { useEmulator } from '../contexts/SharedContext';

import '../styles/Settings.css';

const Settings = () => {
	const [submenu, setSubMenu] = useState('emulators');
	const { emulators, refetchEmulators } = useEmulator();
	const { hideModal } = useModal();

	useEffect(() => {
		console.log('fetching configs');
		refetchEmulators();
	}, []);

	const ResetEmulator = async (e, emulatorName) => {
		e.preventDefault();
		await window.configService.resetSettings(emulatorName);
		refetchEmulators();
	};

	const SetEmulator = async (e, emulatorName) => {
		e.preventDefault();
		await window.fileService.selectExe(emulatorName);
		refetchEmulators();
	};

	const SetRomFolder = async (e) => {
		e.preventDefault();
		await window.fileService.selectRomFolder();
		refetchEmulators();
	};

	return (
		<div className="settings-modal">
			<SettingsSidebar emulators={emulators} submenu={submenu} setSubmenu={setSubMenu} />
			<SettingsWindow
				SetEmulator={SetEmulator}
				ResetEmulator={ResetEmulator}
				submenu={submenu}
				SetRomFolder={SetRomFolder}
			/>
			<i className="close-modal bi bi-x" onClick={() => hideModal()}></i>
		</div>
	);
};

export default Settings;
