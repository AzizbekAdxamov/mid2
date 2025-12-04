import express from 'express';
import multer from 'multer';
import { handleUpload } from '../controllers/audioController.js';

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('audio')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio uploads are allowed'));
    }
  }
});

router.post('/upload-audio', upload.single('audio'), handleUpload);

export default router;
