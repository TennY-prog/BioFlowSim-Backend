const Joi = require('joi');

const baseSimulationSchema = {
    projectId: Joi.string().required(),
    parameters: Joi.object().required()
};

const biodegradationSchema = Joi.object({
    ...baseSimulationSchema,
    inputs: Joi.object({
        initialHydrocarbons: Joi.number().min(0).max(10000).required(),
        initialBiomass: Joi.number().min(0).max(1000).required(),
        temperatureC: Joi.number().min(0).max(100).required(),
        oxygenIntrusionRate: Joi.number().min(0).max(10).default(0) // mg/L/h
    }).required()
});

const souringSchema = Joi.object({
    ...baseSimulationSchema,
    inputs: Joi.object({
        initialSulfate: Joi.number().min(0).max(5000).required(),
        initialVFA: Joi.number().min(0).max(5000).required(),
        initialSRB: Joi.number().min(0).max(1000).required(),
        initialH2S: Joi.number().min(0).max(1000).required(),
        temperatureC: Joi.number().min(0).max(100).required()
    }).required()
});

const corrosionSchema = Joi.object({
    ...baseSimulationSchema,
    inputs: Joi.object({
        initialWallThickness: Joi.number().min(0.1).max(100).required(), // mm
        h2sConcentration: Joi.number().min(0).max(1000).required(),
        acidConcentration: Joi.number().min(0).max(1000).required(),
        microbialCount: Joi.number().min(0).max(1e10).default(0),
        phLevel: Joi.number().min(1).max(14).default(7),
        flowVelocity: Joi.number().min(0).max(20).default(1),
        temperatureC: Joi.number().min(0).max(100).required()
    }).required()
});

const producedWaterSchema = Joi.object({
    ...baseSimulationSchema,
    inputs: Joi.object({
        initialBOD: Joi.number().min(0).max(10000).required(),
        initialBiomass: Joi.number().min(0).max(1000).required(),
        initialDissolvedOxygen: Joi.number().min(0).max(20).required(),
        temperatureC: Joi.number().min(0).max(100).required()
    }).required()
});

const validateRequest = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
        if (error) {
            const errorMessage = error.details.map((detail) => detail.message).join(', ');
            return res.status(400).json({ success: false, error: errorMessage });
        }
        req.body = value; // Replace body with validated values (including defaults)
        next();
    };
};

module.exports = {
    validateBiodegradation: validateRequest(biodegradationSchema),
    validateSouring: validateRequest(souringSchema),
    validateCorrosion: validateRequest(corrosionSchema),
    validateProducedWater: validateRequest(producedWaterSchema)
};
