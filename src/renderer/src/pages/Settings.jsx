import { useState } from 'react';
import { useEffect } from 'react';

import SettingsSidebar from '../components/settings/SettingsSidebar';
import SettingsWindow from '../components/settings/SettingsWindow';
import { useConfigContext } from '../contexts/ConfigContext';
import { useModal } from '../contexts/ModalContext';

import '../styles/Settings.css';

const Settings = () => {
	const [submenu, setSubMenu] = useState('emulators');
	const { getAllEmulators, refreshConfig } = useConfigContext();
	const { hideModal } = useModal();
	const emulators = getAllEmulators();

	useEffect(() => {
		refreshConfig();
	}, []);

	const ResetEmulator = async (e, emulatorName) => {
		e.preventDefault();
		await window.configService.resetSettings(emulatorName);
		refreshConfig();
	};

	const SetEmulator = async (e, emulatorName) => {
		e.preventDefault();
		await window.fileService.selectExe(emulatorName);
		refreshConfig();
	};

	const SetRomFolder = async (e) => {
		e.preventDefault();
		await window.fileService.selectRomFolder();
		refreshConfig();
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
