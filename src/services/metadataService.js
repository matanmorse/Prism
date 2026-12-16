import axios from 'axios';
import axiosRetry from 'axios-retry';
import ElectronStore from 'electron-store';

import { searchForHashes } from '../helpers/hashingHelper.js';
import {
	getCoverArtFromName,
	getIGBBMetadata,
	sanitizeRomName,
} from '../helpers/metadataHelper.js';
import { createLogger } from '../logger.js';

const log = createLogger('Metadata Service');

// const systemNames2SystemID = {
//     "Nintendo 64": 2,
//     "SNES/Super Famicom": 3,
//     "Game Boy": 4,
//     "Game Boy Advance": 5,
//     "Game Boy Color": 6,
//     "NES/Famicom": 7,
//     "Playstation": 12,
//     "GameCube": 16,
//     "Nintendo DS": 18,
//     "Wii": 19,
//     "Wii U": 20,
//     "Playstation 2":21,
//     "Xbox": 22,
//     "Playstation Portable": 41,
//     "Nintendo 3DS": 62,
// }

const fileEndingsToSystemID = {
	'3ds': [62],
	cci: [62],
	cia: [62],
	'3dsx': [62],
	nds: [18],
	srl: [18],
	iso: [16, 19, 41, 21, 12],
	rvz: [16, 19],
	gcz: [16, 19],
	gcm: [16, 19],
	wia: [16, 19],
	ciso: [16, 19],
	dol: [16, 19],
	elf: [16, 19, 41],
	wbfs: [19],
	wad: [19],
	cso: [41, 21],
	chd: [41, 21, 12],
	pbp: [41, 12],
	prx: [41],
	wua: [20],
	wux: [20],
	wud: [20],
	rpx: [20],
	n64: [2],
	v64: [2],
	z64: [2],
	sfc: [3],
	smc: [3],
	fig: [3],
	swc: [3],
	gd3: [3],
	nes: [7],
	fds: [7],
	gb: [4],
	nbc: [4],
	gba: [5],
	zso: [21],
	m3u: [12],
	ecm: [12],
	mds: [12],
	mdf: [12],
	cue: [12],
};

const metadataClient = axios.create({
	baseURL: process.env.METADATA_SERVER_URL ?? 'https://prism.matanmorse.dev',
	headers: { 'Content-Type': 'application/json' },
});

// Retry axios client on 429 (upstream rate-limited) or 503 (metadata server rate-limited)
axiosRetry(metadataClient, {
	retries: 5,
	shouldResetTimeout: true,
	retryCondition: (err) => {
		const status = err.response?.status;
		return status === 429 || (status == 503 && !!err.response.headers['retry-after']);
	},
	retryDelay: (retryCount, err) => {
		const retryAfter = Number(err.response?.headers['retry-after']) * 1000;
		const base = retryAfter || Math.min(30_000, 2 ** retryCount * 1000);
		const retryDelay = base + Math.random() * 1000; // jitter
		log.debug(
			`Got Retry-After header ${Number(err.response?.headers['retry-after'])} | Retry-After + Jitter = ${retryDelay / 1000}s`,
		);
		return retryDelay;
	},
	onRetry: (retryCount, err, config) => {
		log.warn(`${config.url} delayed, retry ${retryCount}`);
	},
	onMaxRetryTimesExceeded: (err, retryCount) => {
		log.error(`Max retry (${retryCount}) exceeded to fetch | err: ${err}`);
	},
});

const metadataCache = new ElectronStore();

const getMetadata = async (path) => {
	if (!path) return {};
	const fileExtension = path.split('.').at(-1);
	if (!fileExtension || !Object.hasOwn(fileEndingsToSystemID, fileExtension)) {
		log.warn(
			`Couldn't get metadata for ${path} because ${fileExtension} was undefined or didn't have an associated system ID.`,
		);
		return {};
	}
	const systemIds = fileEndingsToSystemID[fileExtension];
	const filename = path.split('\\').at(-1);

	// Try to find canonical game title by its ROM, if no match found, sanitize ROM filename and use that as the title
	var game = await searchForHashes(systemIds, path);
	if (game === null) {
		const titleFromFilename = sanitizeRomName(filename);
		game = { title: titleFromFilename, coverArt: await getCoverArtFromName(titleFromFilename) };
	}

	// Get the rest of the metadata from SteamGridDB and IGDB
	return {
		...game,
		...(await getIGBBMetadata(game.title)),
		coverArt: await getCoverArtFromName(game.title),
	};
};

export { getMetadata, metadataCache, metadataClient };
