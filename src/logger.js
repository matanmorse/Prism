import path from 'node:path';

import dotenv from 'dotenv';
import { app } from 'electron';
import log from 'electron-log/main';

dotenv.config({ quiet: true });

const isDev = process.env.NODE_ENVIRONMENT === 'Development';
// Initialize log
log.transports.console.level = isDev ? 'debug' : 'warn';
log.transports.file.level = isDev ? 'debug' : 'warn';
log.transports.file.maxSize = 5 * 1024 * 1024;

const body = '[{level}] {scope} {text}';
log.transports.console.format = `%c{h}:{i}:{s} ${body.split(' {text}')[0]}%c {text}`;
log.transports.file.format = `{h}:{i}:{s} ${body}`;
log.transports.console.useStyles = true;

export const logPath = isDev
	? path.join(app.getAppPath(), 'logs', 'main.log')
	: path.join(app.getPath('userData'), 'logs', 'main.log');
log.transports.file.resolvePathFn = () => logPath;
log.transports.file.getFile().clear();

export const createLogger = (scope) => log.scope(scope);
