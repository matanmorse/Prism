import { configDotenv } from 'dotenv';

import { createLogger } from '../logger.js';

configDotenv({ quiet: true });
const logger = createLogger('Config Validation');
// Warn in prod, err in dev
const log = process.env.NODE_ENVIRONMENT === 'DEVELOPMENT' ? logger.warn : logger.error;

export const validateConfig = (config) => {
	const emulators = config.emulators ?? [];
	const formatToEmulators = config.fileFormats ?? {};
	const formatToSystemIds = config.fileFormatsToSystemIds ?? {};
	const systemNameToId = config.systemNamesToSystemIds ?? {};

	const emulatorNames = new Set(emulators.map((e) => e.name));
	const emulatorsInFormatMap = new Set(Object.values(formatToEmulators).flat());
	const formatsUsedByEmulators = new Set(emulators.flatMap((e) => e.fileFormats ?? []));

	// 1) Emulators that appear in no entry of the top-level "fileFormats" map
	for (const name of emulatorNames) {
		if (!emulatorsInFormatMap.has(name))
			log(`"${name}" is not listed under any extension in "fileFormats"`);
	}

	// 2) Extensions in "fileFormats" missing from "fileFormatsToSystemIds"
	for (const ext of Object.keys(formatToEmulators)) {
		if (!(ext in formatToSystemIds))
			log(`".${ext}" is in "fileFormats" but not in "fileFormatsToSystemIds"`);
	}

	// 3) Emulator systemNames missing from "systemNamesToSystemIds"
	for (const e of emulators) {
		for (const sys of e.systemNames ?? []) {
			if (!(sys in systemNameToId))
				log(`${e.name}: system "${sys}" is not in "systemNamesToSystemIds"`);
		}
	}

	// 4) Extensions in "fileFormatsToSystemIds" missing from "fileFormats"
	for (const ext of Object.keys(formatToSystemIds)) {
		if (!(ext in formatToEmulators))
			log(`".${ext}" is in "fileFormatsToSystemIds" but not in "fileFormats"`);
	}

	// 5) Extensions in "fileFormats" that no emulator's own "fileFormats" array uses
	for (const ext of Object.keys(formatToEmulators)) {
		if (!formatsUsedByEmulators.has(ext))
			log(`".${ext}" is in "fileFormats" but no emulator lists it`);
	}

	// 6) Missing Windows install link
	for (const e of emulators) {
		if (!e.installLinks?.windows) log(`${e.name ?? '<unnamed>'}: missing installLinks.windows`);
	}

	// 7) Required keys
	const requiredKeys = ['name', 'prettyName', 'finalExeName', 'systemNames', 'fileFormats'];
	for (const [i, e] of emulators.entries()) {
		for (const key of requiredKeys) {
			if (e[key] === undefined) log(`${e.name ?? `emulators[${i}]`}: missing "${key}"`);
		}
	}

	// 8) Extra checks
	// 8a) Duplicate emulator names
	const seen = new Set();
	for (const e of emulators) {
		if (seen.has(e.name)) log(`duplicate emulator name "${e.name}"`);
		seen.add(e.name);
	}

	// 8b) Emulator's own "fileFormats" vs the top-level extension map, both directions
	for (const e of emulators) {
		for (const ext of e.fileFormats ?? []) {
			if (!formatToEmulators[ext]?.includes(e.name)) {
				log(`${e.name} lists ".${ext}" but "fileFormats.${ext}" doesn't list ${e.name}`);
			}
		}
	}
	for (const [ext, names] of Object.entries(formatToEmulators)) {
		for (const name of names) {
			const emu = emulators.find((e) => e.name === name);
			if (!emu) log('8b', `"fileFormats.${ext}" references unknown emulator "${name}"`);
			else if (!(emu.fileFormats ?? []).includes(ext)) {
				log(
					`"fileFormats.${ext}" lists ${name}, but ${name}.fileFormats doesn't include it`,
				);
			}
		}
	}

	// 8c) System IDs in the extension map that no system name maps to
	const knownIds = new Set(Object.values(systemNameToId));
	for (const [ext, ids] of Object.entries(formatToSystemIds)) {
		for (const id of ids) {
			if (!knownIds.has(id))
				log(
					`".${ext}" maps to system ID ${id}, which has no name in "systemNamesToSystemIds"`,
				);
		}
	}

	// 8d) Malformed extensions (leading dot, uppercase, whitespace)
	const allExts = [
		...Object.keys(formatToEmulators),
		...Object.keys(formatToSystemIds),
		...formatsUsedByEmulators,
	];
	for (const ext of new Set(allExts)) {
		if (ext !== ext.toLowerCase().trim() || ext.startsWith('.'))
			log(`malformed extension "${ext}"`);
	}

	// 8e) Empty-string CLI args
	for (const e of emulators) {
		if (e.cliArgs?.some((a) => a.trim() === ''))
			log(`${e.name}: cliArgs contains an empty string`);
	}

	// 8f) Install links that aren't valid https URLs, or aren't a zip/7z archive
	for (const e of emulators) {
		for (const [platform, link] of Object.entries(e.installLinks ?? {})) {
			try {
				const url = new URL(link);
				if (url.protocol !== 'https:')
					log('8f', `${e.name}/${platform}: link is not https`);
				if (!/\.(zip|7z)$/i.test(url.pathname))
					log('8f', `${e.name}/${platform}: link doesn't end in .zip/.7z`);
			} catch {
				log(`${e.name}/${platform}: invalid URL`);
			}
		}
	}

	// 8g) Duplicate entries within an array
	const dupes = (arr) => arr.filter((x, i) => arr.indexOf(x) !== i);
	for (const e of emulators) {
		for (const key of ['fileFormats', 'systemNames']) {
			const d = dupes(e[key] ?? []);
			if (d.length) log(`${e.name}.${key} has duplicates: ${d.join(', ')}`);
		}
	}
};
