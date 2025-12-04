import OpenAI from 'openai';
import { stageLog } from '../utils/logger.js';

const openaiClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is required for image generation with OpenAI models');
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

const stabilityClient = async (prompt) => {
  if (!process.env.STABILITY_API_KEY) {
    throw new Error('STABILITY_API_KEY is required for SDXL generation');
  }
  const response = await fetch('https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${process.env.STABILITY_API_KEY}`
    },
    body: JSON.stringify({
      cfg_scale: 7,
      width: 1024,
      height: 1024,
      samples: 1,
      steps: 40,
      text_prompts: [{ text: prompt }]
    })
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`SDXL generation failed: ${text}`);
  }
  const data = await response.json();
  const base64 = data?.artifacts?.[0]?.base64;
  if (!base64) throw new Error('No image returned from SDXL');
  return `data:image/png;base64,${base64}`;
};

export const generateImage = async (prompt, model) => {
  const normalized = (model || '').toLowerCase();
  stageLog('[IMAGE MODEL USED]', normalized || 'dall-e-3');

  if (normalized === 'sdxl') {
    const image = await stabilityClient(prompt);
    stageLog('[IMAGE GENERATED SUCCESSFULLY]', 'SDXL complete');
    return { image, provider: 'stability' };
  }

  const client = openaiClient();
  const openAiModel = normalized === 'dall-e-2' ? 'dall-e-2' : 'dall-e-3';
  const response = await client.images.generate({
    model: openAiModel,
    prompt,
    size: '1024x1024',
    quality: 'standard',
    response_format: 'b64_json'
  });
  const base64 = response.data?.[0]?.b64_json;
  if (!base64) {
    throw new Error('No image returned from OpenAI');
  }
  stageLog('[IMAGE GENERATED SUCCESSFULLY]', openAiModel);
  return { image: `data:image/png;base64,${base64}`, provider: 'openai' };
};
