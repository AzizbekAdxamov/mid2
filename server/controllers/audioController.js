import { runVoiceToImagePipeline } from '../services/agentService.js';
import { logEvent } from '../utils/logger.js';

export const handleUpload = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Audio file is required. Please provide audio under the "audio" field.');
    }
    const { model } = req.body;
    logEvent('info', 'Upload received', { filename: req.file.originalname, size: req.file.size, model });

    const result = await runVoiceToImagePipeline({ file: req.file, model });
    res.json({
      status: 'success',
      ...result
    });
  } catch (err) {
    next(err);
  }
};
