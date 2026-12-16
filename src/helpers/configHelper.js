export function buildIndexes({ systems, emulators }) {
	const extToEmulators = {};
	const extToSystemKeys = {};
	const add = (map, ext, value) => (map[ext] ??= new Set()).add(value);

	for (const [emuKey, emu] of Object.entries(emulators)) {
		for (const [sysKey, exts] of Object.entries(emu.systems)) {
			for (const ext of exts) {
				add(extToEmulators, ext, emuKey);
				add(extToSystemKeys, ext, sysKey);
			}
		}
	}

	const toArrays = (map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [k, [...v]]));

	return {
		fileFormats: toArrays(extToEmulators), // ext -> emulator keys
		fileFormatsToSystemIds: Object.fromEntries(
			Object.entries(extToSystemKeys).map(([ext, keys]) => [
				ext,
				[...keys].map((k) => systems[k].systemId).filter((id) => id != null),
			]),
		),
		systemNamesToSystemIds: Object.fromEntries(
			Object.values(systems)
				.filter((s) => s.systemId != null)
				.map((s) => [s.name, s.systemId]),
		),
		retroAchievementsSystemNames: Object.values(systems)
			.filter((s) => s.retroAchievements)
			.map((s) => s.name),
	};
}
