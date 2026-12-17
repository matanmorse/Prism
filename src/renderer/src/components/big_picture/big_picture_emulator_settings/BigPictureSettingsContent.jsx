import { Download, FolderCogIcon, ScanSearchIcon, X } from 'lucide-react';

import { useBigPicture } from '../../../contexts/BigPictureContext';
import { useConfigContext } from '../../../contexts/ConfigContext';
import { useLibrary } from '../../../contexts/LibraryContext';
import { useEmulator } from '../../../contexts/SharedContext';
import EmulatorIcon from '../../EmulatorIcon';
import FocusButton from '../../focus/FocusButton';
import FocusProgressButton from '../../focus/FocusProgressButton';

export default function BigPictureSettingsContent({ selected }) {
	const { isEmulatorConfigured, refetchEmulators, emulators } = useEmulator();
	const { setHasConfigToggle, hasConfigToggle } = useLibrary();
	const { fetchConfig } = useConfigContext();
	const { pauseNavigation, resumeNavigation } = useBigPicture();
	const ResetEmulator = async () => {
		await window.configService.resetSettings(selected);
		await refetchEmulators();
		await fetchConfig();
	};

	const DoAutoInstallation = async () => {
		await window.autoInstallService.autoInstallAndConfigure(selected);
		await refetchEmulators();
		await fetchConfig();
		setHasConfigToggle(!hasConfigToggle);
	};

	const DoAutoScan = async () => {
		await window.scanService.doEmulatorAutoScan(selected);
		await refetchEmulators();
		await fetchConfig();
		setHasConfigToggle(!hasConfigToggle);
	};

	const DoManualSelect = async () => {
		pauseNavigation();
		try {
			await SetEmulator(selected);
			await fetchConfig();
		} finally {
			setHasConfigToggle(!hasConfigToggle);
			resumeNavigation();
		}
	};

	const SetEmulator = async () => {
		await window.fileService.selectExe(selected);
		refetchEmulators();
		await fetchConfig();
	};

	const formatList = (items) => {
		if (!items?.length) return '';
		if (items.length === 1) return items[0];
		if (items.length === 2) return `${items[0]} & ${items[1]}`;
		return `${items.slice(0, -1).join(', ')} & ${items.at(-1)}`;
	};
	const systemNamesFormatted = formatList(
		emulators?.find((e) => e.name === selected)?.systemNames,
	);

	return (
		<>
			<div className="settings-header">
				<div className="icon-wrapper">
					<EmulatorIcon emulatorName={selected} size={10} />
				</div>
				<div className="emulator-info">
					<div className="emulator-title header-noweight text-lg text-highlight">
						{selected}
					</div>
					<span className="emulator-systems">{systemNamesFormatted}</span>
					{isEmulatorConfigured(selected) ? (
						<span className="pill pill-success">Configured</span>
					) : (
						<span className="pill pill-danger">Not Configured</span>
					)}
				</div>
			</div>
			<hr />
			<div className="emulator-exe">
				<label>Executable Path</label>
				<div className="exe-path-wrapper">
					<div className="exe-path">
						{emulators?.find((x) => x.name === selected)?.exePath ?? 'Not configured'}
					</div>
					<FocusButton type={'primary'} onClick={DoManualSelect} icon={<FolderCogIcon />}>
						Browse
					</FocusButton>
				</div>
			</div>
			<div className="emulator-settings-actions">
				<label>Actions</label>
				<div className="button-group">
					<FocusProgressButton
						type={'primary'}
						large={true}
						onClick={DoAutoInstallation}
						focusKey={'AUTO_INSTALL_BUTTON'}
						focusOnBack={selected}
					>
						<Download /> Auto-Install
					</FocusProgressButton>
					<FocusProgressButton
						type={'primary'}
						large={true}
						onClick={DoAutoScan}
						focusKey={'AUTO_SCAN_BUTTON'}
						focusOnBack={selected}
					>
						<ScanSearchIcon /> Scan{' '}
					</FocusProgressButton>
					<FocusButton
						type={'danger'}
						large={true}
						onClick={ResetEmulator}
						focusKey={'RESET_BUTTON'}
						focusOnBack={selected}
					>
						<X /> Reset
					</FocusButton>
				</div>
			</div>
		</>
	);
}
