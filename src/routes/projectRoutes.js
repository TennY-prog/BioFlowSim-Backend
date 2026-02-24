const express = require('express');
const router = express.Router();
const { createProject, getProjects, getProjectById } = require('../controllers/projectController');

// POST /projects
router.post('/', createProject);

// GET /projects
router.get('/', getProjects);

// GET /projects/:id
router.get('/:id', getProjectById);

module.exports = router;
