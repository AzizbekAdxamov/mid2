import dotenv from 'dotenv';
import app from './app.js';
import { logEvent } from './utils/logger.js';

dotenv.config({ path: '../.env' });

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  logEvent('info', `Voice-to-Image backend running on port ${PORT}`);
});
