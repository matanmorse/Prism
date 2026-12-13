import log from 'electron-log/main'
import dotenv from 'dotenv'

dotenv.config({ quiet: true })

// Initialize log
log.transports.console.level = process.env.NODE_ENVIRONMENT === 'Development' ? 'debug' : 'warn'
log.transports.file.level = 'info';
log.transports.file.maxSize = 5 * 1024 * 1024;

const body = '[{level}] {scope} {text}';
log.transports.console.format = `%c{h}:{i}:{s} ${body.split(' {text}')[0]}%c {text}`;
log.transports.file.format = `[{y}-{m}-{d}] %c{h}:{i}:{s} ${body.split(' {text}')[0]}%c {text}`;
log.transports.console.useStyles = true

export const createLogger = (scope) => log.scope(scope);
