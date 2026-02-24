const Project = require('../models/Project');

const createProject = async (req, res, next) => {
    try {
        const { name, description, tags, assumptions } = req.body;

        const project = new Project({
            name,
            description,
            tags,
            assumptions
        });

        await project.save();
        res.status(201).json({ success: true, data: project });
    } catch (error) {
        next(error);
    }
};

const getProjects = async (req, res, next) => {
    try {
        const projects = await Project.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: projects.length, data: projects });
    } catch (error) {
        next(error);
    }
};

const getProjectById = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ success: false, error: 'Project not found' });
        }

        res.status(200).json({ success: true, data: project });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createProject,
    getProjects,
    getProjectById
};
