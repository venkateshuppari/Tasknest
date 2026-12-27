import { Router } from 'express';
import { Task, User, Team, STATUSES } from '../models.js';
import { fail, requireAuth } from '../http.js';

const router = Router();
router.use(requireAuth);

// Only these fields can be set by the client (never "team")
async function pick(body = {}, team) {
  const data = {};
  for (const key of ['title', 'description', 'status', 'priority', 'dueDate', 'assignee']) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  if (data.assignee === '') data.assignee = null;
  if (data.dueDate === '') data.dueDate = null;
  if (data.assignee && !(await User.exists({ _id: data.assignee, team }))) throw fail(400, 'Assignee is not in your team');
  return data;
}

router.get('/team', async (req, res) => {
  const team = await Team.findById(req.user.team);
  const members = await User.find({ team: team._id }, 'name');
  res.json({ name: team.name, code: team.code, members });
});

router.get('/tasks', async (req, res) => {
  const filter = { team: req.user.team };
  if (STATUSES.includes(req.query.status)) filter.status = req.query.status;
  res.json(await Task.find(filter).sort({ createdAt: -1 }).populate('assignee', 'name'));
});

router.post('/tasks', async (req, res) => {
  const task = await Task.create({ ...(await pick(req.body, req.user.team)), team: req.user.team });
  res.status(201).json(task);
});

router.patch('/tasks/:id', async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, team: req.user.team });
  if (!task) throw fail(404, 'Task not found');
  task.set(await pick(req.body, req.user.team));
  res.json(await task.save());
});

router.delete('/tasks/:id', async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, team: req.user.team });
  if (!task) throw fail(404, 'Task not found');
  res.status(204).end();
});

export default router;
