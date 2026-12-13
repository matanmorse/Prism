import path from 'path'
import fs from 'fs/promises'
import fs_sync from 'fs'
import os from 'os'
import config, { setEmulatorPath } from './configService.js';
import { romStore } from './fileService.js';
import { getMetadata, metadataCache } from './metadataService.js';
import withCache from '../caching.js';
import { createLogger } from '../logger.js';

const log = createLogger("Scan Service")

const DEFAULT_SCAN_FOLDERS = [
  path.join(os.homedir(), 'Desktop'),
  path.join(os.homedir(), 'Downloads'),
  path.join(os.homedir(), 'Documents'),
  path.join(os.homedir(), 'DOESNT EXIST'),
  "C:\\Program Files",
  process.env.APPDATA,
].filter(Boolean);

const doRomAutoScan = async() => {
    var scanResult = await Promise.all(DEFAULT_SCAN_FOLDERS.map(async (folder) => {
        return await scanForRoms(folder);
    }))
    scanResult = scanResult.flat(Infinity).filter(Boolean);
    // only set new/unique roms
    const existing = romStore.get('roms') ?? [];
    const merged = [...new Set([...existing, ...scanResult])];
    romStore.set('roms', merged);
    
    // fetch metadata for new roms so that cache is populated
    await Promise.all(merged.map(async (x) => {
        await withCache(metadataCache, 'metadata', x, () => getMetadata(x))
    }));
    return merged;
}

/* Returns all valid roms within the folder and its subfolders */
const scanForRoms = async (folderPath) => {
    const roms = [];    
    if (!fs_sync.existsSync(folderPath)) return;

    const scan = async (dir) => {
        // log.debug(`Scanning ${dir}`)
        try {
            const entries = await fs.readdir(dir, { withFileTypes: true });
            await Promise.all(entries.map(async (entry) => {
                const fullPath = path.join(dir, entry.name);
                if (entry.isDirectory()) {
                    await scan(fullPath);
                } else if (entry.isFile() && isSupportedFileType(entry.name)) {
                    log.info(`Found ${fullPath}`)
                    roms.push(fullPath);
                }
            }));
        }
        catch (e) {
            log.debug("Caught error when scanning " + dir + ' ' + e)
        }

  };

  await scan(folderPath);
  return roms;
}

const doEmulatorAutoScan = async(emulatorName) => {
    log.debug(`Scanning for ${emulatorName}...`);
    const emulatorExeName = config.emulators.find(x => x.name === emulatorName).finalExeName

    var response = await Promise.all(DEFAULT_SCAN_FOLDERS.map(async (folder) => {
        return await scanForExe(emulatorExeName, folder)
    }))
    response = response.filter(Boolean).find(Boolean); // find first non-undefined entry
    log.info(`Result of scan for ${emulatorName} : ${response}`);
    if (!response) return undefined;
    setEmulatorPath(emulatorName, response);
}

const scanForExe = async (filename, dir) => {
    if (!fs_sync.existsSync(dir)) return;
    log.debug('Scanning ' + dir)
    const scan = async (dir) => {
        var entries;
        try {
            entries = await fs.readdir(dir, { withFileTypes: true });
        }
        catch (e) {
            log.debug(`[Scan Service] Error scanning ${dir}: ${e}`)
            return undefined
        }

        const result = await Promise.all(entries.map(async (entry) => {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                return await scan(fullPath);
            } else if (entry.isFile() && entry.name === filename) {
                const emulatorExePath = path.join(entry.parentPath, entry.name)
                log.info(`Found emulator at ${emulatorExePath}`)
                return emulatorExePath;
            }
        }));
        return result.flat(Infinity).filter(Boolean).find(Boolean);
    }
    return await scan(dir)
}

/* Returns if the full file path is compatible with any supported emulators */
const isSupportedFileType = (filePath) => {
    if (!filePath.includes('.')) return false
    const fileExtension = filePath.split('.').at(-1);

    for (const element of config.emulators) {
        for (const format of element.fileFormats) {
            if (format === fileExtension) {
                return true;
            }
        }
    }
    return false
}

export {
    doRomAutoScan,
    doEmulatorAutoScan
}