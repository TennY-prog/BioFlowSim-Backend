const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['active', 'archived', 'completed'], default: 'active' },
    tags: [{ type: String }],
    // Global assumptions or defaults
    assumptions: {
        temperatureC: { type: Number, default: 25 },
        pH: { type: Number, default: 7.0 },
    },
    riskThresholds: {
        biodegradationEnv: { low: { type: Number, default: 5 }, med: { type: Number, default: 20 } },
        souringSafety: { low: { type: Number, default: 10 }, med: { type: Number, default: 50 } },
        souringCorrosion: { low: { type: Number, default: 15 }, med: { type: Number, default: 30 } },
        corrosionTotal: { low: { type: Number, default: 20 }, med: { type: Number, default: 50 } },
        producedWaterEnv: { low: { type: Number, default: 10 }, med: { type: Number, default: 30 } }
    }
}, { timestamps: true });

const Project = mongoose.model('Project', projectSchema);
module.exports = Project;
