import fs from 'fs';
import path from 'path';

const logDir = path.resolve('server/logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logFile = path.join(logDir, 'app.log');

export const logEvent = (level, message, meta = {}) => {
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    message,
    meta
  };
  const line = JSON.stringify(payload);
  console.log(line);
  fs.appendFile(logFile, line + '\n', () => {});
};

export const stageLog = (stage, detail) => {
  logEvent('info', stage, { detail });
};

export const logError = (error, meta = {}) => {
  logEvent('error', error.message || error, { stack: error.stack, ...meta });
};

export default { logEvent, stageLog, logError };
