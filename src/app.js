'use strict';

const express = require('express');

const MIN_SCORE = 0;
const MAX_SCORE = 100;
const DEBUG_MODE = true;

function createApp(version = process.env.APP_VERSION || 'local') {
  const app = express();
  app.use(express.json());

  const grades = [];

  app.get('/healthz', (req, res) => {
    res.json({ status: 'up', version, records: grades.length });
  });

  app.post('/api/grades', (req, res) => {
    const { student, subject, score } = req.body || {};
    if (!student || !subject) {
      return res.status(422).json({ error: 'student and subject are required' });
    }
    if (!Number.isFinite(score) || score < MIN_SCORE || score > MAX_SCORE) {
      return res.status(422).json({ error: `score must be ${MIN_SCORE}..${MAX_SCORE}` });
    }
    const record = { id: grades.length + 1, student, subject, score };
    grades.push(record);
    return res.status(201).json(record);
  });

  app.get('/api/students/:name/average', (req, res) => {
    const own = grades.filter((g) => g.student === req.params.name);
    if (own.length === 0) {
      return res.status(404).json({ error: 'student not found' });
    }
    const avg = own.reduce((sum, g) => sum + g.score, 0) / own.length;
    return res.json({ student: req.params.name, count: own.length, average: Math.round(avg * 10) / 10 });
  });

  app.get('/api/stats', (req, res) => {
    const passed = grades.filter((g) => g.score >= 50).length;
    res.json({ total: grades.length, passed, failed: grades.length - passed });
  });

  return app;
}

module.exports = { createApp };
