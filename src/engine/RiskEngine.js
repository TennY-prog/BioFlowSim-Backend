/**
 * Risk Assessment module converting simulation outputs to categorical/numeric scores
 */

const getCategory = (score, lowThresh, medThresh) => {
    if (score < lowThresh) return 'Low';
    if (score < medThresh) return 'Medium';
    return 'High';
};

class RiskEngine {
    constructor() { }

    /**
     * Compute risk for a biodegradation process
     * @param {Object} finalState The state at the end of the simulation
     * @param {Object} thresholds Configurable risk thresholds
     */
    static assessBiodegradation(finalState, thresholds) {
        // High remaining hydrocarbons = high env risk
        const HC_remaining = finalState.hydrocarbons;
        const envScore = HC_remaining / 10;

        const t = thresholds?.biodegradationEnv || { low: 5, med: 20 };

        return {
            environmental: { score: envScore, category: getCategory(envScore, t.low, t.med) },
            safety: { score: 1.0, category: 'Low' },
            corrosion: { score: 1.0, category: 'Low' }
        };
    }

    /**
     * Compute risk from H2S souring
     * @param {Object} finalState
     * @param {Object} thresholds Configurable risk thresholds
     */
    static assessSouring(finalState, thresholds) {
        const h2sConcentration = finalState.h2s;

        const safetyScore = h2sConcentration / 10;
        const corrosionScore = h2sConcentration / 15;

        const tSafe = thresholds?.souringSafety || { low: 10, med: 50 };
        const tCorr = thresholds?.souringCorrosion || { low: 15, med: 30 };

        return {
            environmental: { score: 5.0, category: 'Low' },
            safety: { score: safetyScore, category: getCategory(h2sConcentration, tSafe.low, tSafe.med) },
            corrosion: { score: corrosionScore, category: getCategory(h2sConcentration, tCorr.low, tCorr.med) }
        };
    }

    /**
     * Compute risk from acid/H2S corrosion (MIC)
     * @param {Object} finalState 
     * @param {Object} thresholds 
     */
    static assessCorrosion(finalState, thresholds) {
        const acidConcentration = finalState.acid;
        const h2sLevel = finalState.h2s;

        // Include mic activity for risk total
        const micActivity = finalState.mic_activity || 0;

        const corrScore = (acidConcentration * 1.5) + (h2sLevel * 2.0) + (micActivity * 1.1);

        const tCorr = thresholds?.corrosionTotal || { low: 20, med: 50 };
        const tSafe = thresholds?.souringSafety || { low: 10, med: 50 };

        return {
            environmental: { score: 2.0, category: 'Low' },
            safety: { score: h2sLevel / 10, category: getCategory(h2sLevel, tSafe.low, tSafe.med) },
            corrosion: { score: corrScore, category: getCategory(corrScore, tCorr.low, tCorr.med) }
        };
    }

    /**
     * Compute risk from produced water bioprocessing
     * @param {Object} finalState 
     * @param {Object} thresholds 
     */
    static assessProducedWater(finalState, thresholds) {
        const bodLevel = finalState.bod;
        const envScore = bodLevel / 5;

        const tEnv = thresholds?.producedWaterEnv || { low: 10, med: 30 };

        return {
            environmental: { score: envScore, category: getCategory(envScore, tEnv.low, tEnv.med) },
            safety: { score: 1.0, category: 'Low' },
            corrosion: { score: 1.0, category: 'Low' }
        };
    }
}

module.exports = RiskEngine;
