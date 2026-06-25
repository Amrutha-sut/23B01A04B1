import fs from 'fs';
import path from 'path';

export function loggingMiddleware(actionName, details) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${actionName}] : ${JSON.stringify(details)}\n`;
    fs.appendFileSync(path.resolve('./app.log'), logMessage);
}
