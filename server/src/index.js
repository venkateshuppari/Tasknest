import mongoose from 'mongoose';
import { app } from './app.js';

const { MONGO_URL, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGO_URL || !JWT_SECRET) throw new Error('Set MONGO_URL and JWT_SECRET in server/.env');
await mongoose.connect(MONGO_URL);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
