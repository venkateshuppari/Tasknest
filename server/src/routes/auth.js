import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomBytes } from 'node:crypto';
import { User, Team } from '../models.js';
import { fail } from '../http.js';

const router = Router();
const session = (user) => ({ token: jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' }) });
// Accept only strings, so query objects such as {"$ne": null} never reach MongoDB
const text = (v) => (typeof v === 'string' ? v.trim() : '');

router.post('/register', async (req, res) => {
  const [name, email, password, teamName, code] = ['name', 'email', 'password', 'teamName', 'code'].map((k) => text(req.body?.[k]));
  if (!name || !email) throw fail(400, 'Name and email are required');
  if (password.length < 8) throw fail(400, 'Password needs at least 8 characters');
  if (!code && !teamName) throw fail(400, 'Enter a team name or an invite code');
  if (await User.exists({ email: email.toLowerCase() })) throw fail(409, 'That email is already registered');

  const team = code
    ? await Team.findOne({ code: code.toUpperCase() })
    : new Team({ name: teamName, code: randomBytes(8).toString('hex').toUpperCase() });
  if (!team) throw fail(404, 'Invite code not found');
  const user = new User({ name, email, team: team._id, passwordHash: await bcrypt.hash(password, 10) });
  await user.validate(); // check the user first, so bad input leaves no empty team
  if (team.isNew) await team.save();
  await user.save();
  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const user = await User.findOne({ email: text(req.body?.email).toLowerCase() });
  if (!user || !(await bcrypt.compare(text(req.body?.password), user.passwordHash))) throw fail(401, 'Wrong email or password');
  res.json(session(user));
});

export default router;
