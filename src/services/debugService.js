import { createLogger } from "../logger.js"
import { romStore } from "./fileService.js"
import { metadataCache } from "./metadataService.js"

const log = createLogger("Debug Service")
const clearCache = (key) => {
    log.info('clearing ' + key)
    if (key === 'metadata') {
        metadataCache.delete('metadata')
    }
    else if (key === 'gameLists') {
        metadataCache.delete('gameLists')
    }
} 

const clearRoms = () => {
    log.info('clearing roms')
    romStore.delete('roms')
}

export {clearCache, clearRoms}