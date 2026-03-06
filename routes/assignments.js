const router = require('express').Router();
const Assignment = require('../models/Assignment');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    let assignments;
    if (req.user.role === 'Teacher') {
      assignments = await Assignment.find({ teacher: req.user.id });
    } else {
      assignments = await Assignment.find({});
    }
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'Teacher') return res.status(403).json({ msg: 'Access denied' });
  const { title, description, dueDate, subject } = req.body;
  try {
    const assignment = new Assignment({ title, description, dueDate, subject, teacher: req.user.id });
    await assignment.save();
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
