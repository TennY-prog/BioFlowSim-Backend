const express = require('express');
const router = express.Router();
const {
    runBiodegradation,
    runSouring,
    runCorrosion,
    runProducedWater,
    getAllRuns
} = require('../controllers/simulationController');

const {
    validateBiodegradation,
    validateSouring,
    validateCorrosion,
    validateProducedWater
} = require('../middlewares/validator');

// GET /simulate
router.get('/', getAllRuns);

// POST /simulate/biodegradation
router.post('/biodegradation', validateBiodegradation, runBiodegradation);

// POST /simulate/souring
router.post('/souring', validateSouring, runSouring);

// POST /simulate/corrosion
router.post('/corrosion', validateCorrosion, runCorrosion);

// POST /simulate/produced-water
router.post('/produced-water', validateProducedWater, runProducedWater);

module.exports = router;
