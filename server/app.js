import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import audioRoutes from './routes/audioRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.get('/health', (_, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.use('/api', audioRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
