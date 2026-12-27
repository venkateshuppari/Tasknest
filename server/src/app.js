import express from 'express';
import cors from 'cors';
import auth from './routes/auth.js';
import tasks from './routes/tasks.js';
import { errorHandler } from './http.js';

export const app = express();
app.use(cors(), express.json({ limit: '20kb' }));
app.use('/api/auth', auth);
app.use('/api', tasks);
app.use(errorHandler);
