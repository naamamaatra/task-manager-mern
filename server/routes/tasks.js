const express = require('express');
const { body, query, param } = require('express-validator');
const Task = require('../models/Task');
const protect = require('../middleware/auth');
const { validate } = require('../middleware/error');

const router = express.Router();
router.use(protect);

const STATUSES = ['todo', 'in-progress', 'done'];
const PRIORITIES = ['low', 'medium', 'high'];

const taskRules = (required) => [
  body('title')
    .if((v, { req }) => required || req.body.title !== undefined)
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 120 })
    .withMessage('Title must be at most 120 characters'),
  body('description').optional().isString().isLength({ max: 1000 }),
  body('status').optional().isIn(STATUSES).withMessage(`Status must be one of ${STATUSES.join(', ')}`),
  body('priority').optional().isIn(PRIORITIES).withMessage(`Priority must be one of ${PRIORITIES.join(', ')}`),
  body('dueDate').optional({ nullable: true, values: 'falsy' }).isISO8601().withMessage('dueDate must be a valid date'),
];

const idRule = param('id').isMongoId().withMessage('Invalid task id');

// List tasks (with optional filters)
router.get(
  '/',
  [
    query('status').optional().isIn(STATUSES),
    query('priority').optional().isIn(PRIORITIES),
    query('search').optional().isString().isLength({ max: 100 }),
  ],
  validate,
  async (req, res, next) => {
    try {
      const filter = { user: req.user._id };
      if (req.query.status) filter.status = req.query.status;
      if (req.query.priority) filter.priority = req.query.priority;
      if (req.query.search) {
        const escaped = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.title = { $regex: escaped, $options: 'i' };
      }
      const tasks = await Task.find(filter).sort({ createdAt: -1 });
      res.json({ tasks });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/', taskRules(true), validate, async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status,
      priority,
      dueDate: dueDate || null,
    });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', [idRule, ...taskRules(false)], validate, async (req, res, next) => {
  try {
    const allowed = ['title', 'description', 'status', 'priority', 'dueDate'];
    const updates = {};
    allowed.forEach((k) => {
      if (req.body[k] !== undefined) updates[k] = req.body[k] === '' ? null : req.body[k];
    });
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', [idRule], validate, async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
