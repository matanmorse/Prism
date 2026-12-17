const hasConfiguredEmulator = async (fileExtension) => {
	if (!fileExtension) return false;
	const supportedEmulators = await window.configService.getSupportedEmulators(fileExtension);
	if (supportedEmulators.length === 0) return false;

	const emulatorsConfig = await window.configService.getEmulatorsConfig();
	console.log(emulatorsConfig);
	return emulatorsConfig
		.filter((e) => supportedEmulators.includes(e.name.toLowerCase()))
		.some((e) => e.exePath);
};

const allConfiguredEmulators = async (fileExtension) => {
	const supportedEmulators = await window.configService.getSupportedEmulators(fileExtension);
	if (supportedEmulators.length === 0) return false;

	const emulatorsConfig = await window.configService.getEmulatorsConfig();
	return emulatorsConfig
		.filter((e) => supportedEmulators.includes(e.name))
		.filter((e) => e.exePath); //
};

export default hasConfiguredEmulator;
export { allConfiguredEmulators };
