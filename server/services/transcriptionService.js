import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import OpenAI from 'openai';
import { stageLog } from '../utils/logger.js';

const tmpDir = path.resolve('server/logs/tmp');

const ensureTmpDir = async () => {
  try {
    await fsp.mkdir(tmpDir, { recursive: true });
  } catch (err) {
    // ignore
  }
};

const openaiClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is required for transcription');
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

export const transcribeAudio = async (fileBuffer, originalName) => {
  await ensureTmpDir();
  const ext = path.extname(originalName) || '.webm';
  const tmpPath = path.join(tmpDir, `${uuidv4()}${ext}`);
  await fsp.writeFile(tmpPath, fileBuffer);
  stageLog('[AUDIO RECEIVED]', { originalName, tmpPath });

  const client = openaiClient();
  const transcript = await client.audio.transcriptions.create({
    file: fs.createReadStream(tmpPath),
    model: 'whisper-1',
    response_format: 'json'
  });
  await fsp.unlink(tmpPath).catch(() => {});
  const text = transcript.text || transcript.data?.text || '';
  stageLog('[TRANSCRIPT GENERATED]', text);
  return text;
};
