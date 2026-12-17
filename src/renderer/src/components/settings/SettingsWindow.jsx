import { useConfigContext } from '../../contexts/ConfigContext';
import EmulatorsSettings from './submenus/EmulatorsSettings';
import ROMSettingsWindow from './submenus/ROMSettingsWindow';

const SettingsWindow = ({ submenu, ResetEmulator, SetEmulator, SetRomFolder }) => {
	const SettingsWindowsRegistries = {
		roms: ROMSettingsWindow,
		emulators: EmulatorsSettings,
	};

	const ActiveWindow = SettingsWindowsRegistries[submenu];
	const emulators = useConfigContext().getAllEmulators();
	const SelectedEmulatorExePath = (emulatorName) => {
		if (!emulators.find((x) => x.name === emulatorName)) return undefined;
		return emulators.find((x) => x.name === emulatorName).exePath;
	};

	// const RomFolderPath = () => {
	// 	if (!emulators.find((x) => x.name === 'Rom Folder')) return undefined;
	// 	return emulators.find((x) => x.name === 'Rom Folder').folderPath;
	// };

	return (
		<ActiveWindow
			submenu={submenu}
			resetEmulator={ResetEmulator}
			SetRomFolder={SetRomFolder}
			setEmulator={SetEmulator}
			selectedEmulatorExePath={SelectedEmulatorExePath}
		/>
	);
};

export default SettingsWindow;
