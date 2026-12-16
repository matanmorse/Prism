import dotenv from 'dotenv';

import { createLogger } from '../logger.js';
import { metadataClient } from '../services/metadataService.js';
import { metadataCache } from '../stores.js';

dotenv.config({ quiet: true });
const RAAPILog = createLogger('RAAPI Helper');
const SGDBLog = createLogger('SGDB Helper');
const IGDBLog = createLogger('IGDB Helper');

const sanitizeRomName = (filename) => {
	return filename
		.replace(/\.[^.]+$/, '') // remove extension
		.replace(/\(.*?\)/g, '') // remove (USA), (Europe), (Rev 1), etc.
		.replace(/\[.*?\]/g, '') // remove [!], [b], [h], etc.
		.replace(/\s*-\s*(?:Disc|Disk|CD|Side)\s*\w+/gi, '') // remove - Disc 1, etc.
		.replace(/\s*:\s*/, ' ') // normalize colons
		.replace(/[_]/g, ' ') // underscores to spaces
		.replace(/\s+/g, ' ') // collapse whitespace
		.trim();
};

/* Get game lists for multiple systemIds, using caching */
const getGameLists = async (systemIds) => {
	if (!systemIds) return {};
	let gameLists = metadataCache.get(`gameLists`) ?? {};

	const missing = systemIds.filter((id) => gameLists[id] === undefined);
	if (missing.length > 0) {
		RAAPILog.info(`Getting missing system IDs: `, missing);
		var { data } = await metadataClient.post('/metadata/gamelists', { systemIds: missing });
		gameLists = { ...gameLists, ...data };
		metadataCache.set(`gameLists`, gameLists);
	}

	return systemIds.map((id) => gameLists[id]);
};

const getIGBBMetadata = async (title) => {
	const { data } = await metadataClient.post('/metadata/igdb', { title });
	IGDBLog.info(`[IGDB Helper] Got IGDB Metadata for ${title}`);
	return data;
};

/* use steamgriddb to search for the title, then get the cover art for it */
const getCoverArtFromName = async (title) => {
	const { data } = await metadataClient.post('/metadata/coverart', { title });
	SGDBLog.info(`[SGDB Helper] Got image for ${title}: ${data}`);
	return data;
};

export { getCoverArtFromName, getGameLists, getIGBBMetadata, sanitizeRomName };
