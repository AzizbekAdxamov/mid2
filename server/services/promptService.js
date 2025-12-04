import OpenAI from 'openai';
import { stageLog } from '../utils/logger.js';

const openaiClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is required for prompt generation');
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

export const generateImagePrompt = async (transcript) => {
  const client = openaiClient();
  const completion = await client.chat.completions.create({
    model: process.env.LLM_MODEL || 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content:
          'You convert speech transcripts into vivid, concise image prompts with artistic detail. Include style, lighting, mood, and subject framing. Keep it under 120 words.'
      },
      { role: 'user', content: `Transcript: "${transcript}"` }
    ],
    temperature: 0.7
  });

  const prompt = completion.choices?.[0]?.message?.content?.trim() || transcript;
  stageLog('[IMAGE PROMPT]', prompt);
  return prompt;
};
