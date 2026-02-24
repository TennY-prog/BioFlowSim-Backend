const SimulationRun = require('../models/SimulationRun');
const Project = require('../models/Project');
const SimulationEngine = require('../engine/SimulationEngine');
const RiskEngine = require('../engine/RiskEngine');

const validateProject = async (projectId) => {
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found');
    return project;
};

const saveSimulation = async (type, req, timeSeries, riskAssessment, startTime) => {
    const { projectId, inputs, parameters } = req.body;

    const run = new SimulationRun({
        project: projectId,
        type,
        inputs,
        parameters,
        timeseries: timeSeries,
        riskAssessment,
        executionTimeMs: Date.now() - startTime
    });

    await run.save();
    return run;
};

/**
 * Handle run biodegradation simulation
 */
const runBiodegradation = async (req, res, next) => {
    try {
        const startTime = Date.now();
        const { projectId, inputs, parameters } = req.body;

        const project = await validateProject(projectId);

        // Execute Engine
        const timeSeries = SimulationEngine.biodegradationModel(inputs, parameters);

        // Assess Risk on final state
        const lastState = timeSeries[timeSeries.length - 1].data;
        const risk = RiskEngine.assessBiodegradation(lastState, project.riskThresholds);

        // Save
        const run = await saveSimulation('biodegradation', req, timeSeries, risk, startTime);

        res.status(201).json({ success: true, data: run });
    } catch (error) {
        next(error);
    }
};

/**
 * Handle run souring simulation
 */
const runSouring = async (req, res, next) => {
    try {
        const startTime = Date.now();
        const { projectId, inputs, parameters } = req.body;

        const project = await validateProject(projectId);

        const timeSeries = SimulationEngine.souringModel(inputs, parameters);
        const lastState = timeSeries[timeSeries.length - 1].data;
        const risk = RiskEngine.assessSouring(lastState, project.riskThresholds);
        const run = await saveSimulation('souring', req, timeSeries, risk, startTime);

        res.status(201).json({ success: true, data: run });
    } catch (error) {
        next(error);
    }
};

/**
 * Handle run corrosion risk simulation
 */
const runCorrosion = async (req, res, next) => {
    try {
        const startTime = Date.now();
        const { projectId, inputs, parameters } = req.body;

        const project = await validateProject(projectId);

        const timeSeries = SimulationEngine.corrosionModel(inputs, parameters);
        const lastState = timeSeries[timeSeries.length - 1].data;
        const risk = RiskEngine.assessCorrosion(lastState, project.riskThresholds);
        const run = await saveSimulation('corrosion', req, timeSeries, risk, startTime);

        res.status(201).json({ success: true, data: run });
    } catch (error) {
        next(error);
    }
};

/**
 * Handle run produced water simulation
 */
const runProducedWater = async (req, res, next) => {
    try {
        const startTime = Date.now();
        const { projectId, inputs, parameters } = req.body;

        const project = await validateProject(projectId);

        const timeSeries = SimulationEngine.producedWaterModel(inputs, parameters);
        const lastState = timeSeries[timeSeries.length - 1].data;
        const risk = RiskEngine.assessProducedWater(lastState, project.riskThresholds);
        const run = await saveSimulation('produced-water', req, timeSeries, risk, startTime);

        res.status(201).json({ success: true, data: run });
    } catch (error) {
        next(error);
    }
};

/**
 * Handle get all simulations
 */
const getAllRuns = async (req, res, next) => {
    try {
        const runs = await SimulationRun.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: runs.length, data: runs });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    runBiodegradation,
    runSouring,
    runCorrosion,
    runProducedWater,
    getAllRuns
};
