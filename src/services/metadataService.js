import axios from 'axios';
import axiosRetry from 'axios-retry';

import { searchForHashes } from '../helpers/hashingHelper.js';
import {
	getCoverArtFromName,
	getIGBBMetadata,
	sanitizeRomName,
} from '../helpers/metadataHelper.js';
import { createLogger } from '../logger.js';
import { config } from './configService.js';

const log = createLogger('Metadata Service');

const fileEndingsToSystemID = config.fileFormatsToSystemIds;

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

export { getMetadata, metadataClient };
