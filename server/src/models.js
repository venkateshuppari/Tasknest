import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name });

export const Team = model('Team', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  code: { type: String, required: true, unique: true },
}));

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
  passwordHash: { type: String, required: true },
  team: { ...ref('Team'), required: true },
}));

export const STATUSES = ['todo', 'doing', 'done'];
export const Task = model('Task', new Schema({
  team: { ...ref('Team'), required: true, index: true },
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
  description: { type: String, default: '', maxlength: 1000 },
  status: { type: String, enum: STATUSES, default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  dueDate: { type: Date, default: null },
  assignee: { ...ref('User'), default: null },
}, { timestamps: true }));
