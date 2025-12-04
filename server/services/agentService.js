import { transcribeAudio } from './transcriptionService.js';
import { generateImagePrompt } from './promptService.js';
import { generateImage } from './imageService.js';
import { stageLog } from '../utils/logger.js';

export const runVoiceToImagePipeline = async ({ file, model }) => {
  if (!file) throw new Error('Audio file is required');

  const transcript = await transcribeAudio(file.buffer, file.originalname || 'recording.webm');
  const prompt = await generateImagePrompt(transcript);
  const { image, provider } = await generateImage(prompt, model);
  stageLog('[PIPELINE COMPLETE]', { provider });

  return {
    transcript,
    prompt,
    model: model || 'dall-e-3',
    provider,
    image
  };
};
