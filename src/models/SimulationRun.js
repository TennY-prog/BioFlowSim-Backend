const mongoose = require('mongoose');

const riskSchema = new mongoose.Schema({
    environmental: { score: Number, category: String },
    safety: { score: Number, category: String },
    corrosion: { score: Number, category: String }
}, { _id: false });

const simulationRunSchema = new mongoose.Schema({
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    type: {
        type: String,
        enum: ['biodegradation', 'souring', 'corrosion', 'produced-water'],
        required: true
    },
    inputs: { type: mongoose.Schema.Types.Mixed, required: true },
    parameters: { type: mongoose.Schema.Types.Mixed, required: true }, // kinetic parameters
    timeseries: [{
        time: Number,
        data: mongoose.Schema.Types.Mixed
    }],
    riskAssessment: riskSchema,
    runBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['success', 'failed', 'running'], default: 'success' },
    errorMessage: String,
    executionTimeMs: Number
}, { timestamps: true });

const SimulationRun = mongoose.model('SimulationRun', simulationRunSchema);
module.exports = SimulationRun;
