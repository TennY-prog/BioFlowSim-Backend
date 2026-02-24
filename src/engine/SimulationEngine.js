const { arrheniusCorrection, monodGrowth } = require('./kinetics');

class SimulationEngine {

    /**
     * Run Biodegradation Simulation (Hydrocarbon removal)
     * Incorporating Oxygen intrusion and biofouling
     */
    static biodegradationModel(inputs, parameters, dt = 1, tMax = 100) {
        let t = 0;
        const timeSeries = [];

        let S = inputs.initialHydrocarbons; // mg/L
        let X = inputs.initialBiomass; // mg/L
        let DO = 8.0; // Dissolved oxygen mg/L (Assumed initially saturated)
        const O2Intrusion = inputs.oxygenIntrusionRate || 0;

        const muMax = arrheniusCorrection(parameters.muMaxRef, inputs.temperatureC, 25);
        const Ks = parameters.Ks;
        const Ks_O2 = 0.5; // Monod constant for oxygen
        const Y = parameters.yieldCoefficient;
        const kd = parameters.decayRate;

        while (t <= tMax) {
            timeSeries.push({ time: t, data: { hydrocarbons: S, biomass: X, dissolvedOxygen: DO } });

            // Dual Monod Kinetics (Hydrocarbon + Oxygen limit)
            const mu = muMax * (S / (Ks + S)) * (DO / (Ks_O2 + DO));

            // Mass balance derivatives
            const dX_dt = (mu * X) - (kd * X);
            const dS_dt = - (1 / Y) * (mu * X);

            // Assume 1 mg HC requires ~3 mg O2 to degrade completely
            const dDO_dt = O2Intrusion - (3.0 * (mu * X) / Y);

            X = Math.max(0, X + dX_dt * dt);
            S = Math.max(0, S + dS_dt * dt);
            DO = Math.max(0, DO + dDO_dt * dt);

            t += dt;
        }

        return timeSeries;
    }

    /**
     * Run Souring Simulation (Sulfate Reduction -> H2S)
     * Incorporating Acid gas formation
     */
    static souringModel(inputs, parameters, dt = 1, tMax = 100) {
        let t = 0;
        const timeSeries = [];

        let SO4 = inputs.initialSulfate;
        let VFA = inputs.initialVFA;
        let X_SRB = inputs.initialSRB;
        let H2S = inputs.initialH2S || 0;
        let CO2 = 0; // Acid gas formation from VFA oxidation

        const muMaxSRB = arrheniusCorrection(parameters.muMaxRef, inputs.temperatureC, 30);
        const Ks_SO4 = parameters.Ks_SO4;
        const Ks_VFA = parameters.Ks_VFA;
        const Y_SRB = parameters.yieldCoefficient;
        const kd = parameters.decayRate;
        const H2S_yield = parameters.h2sYield;

        while (t <= tMax) {
            timeSeries.push({ time: t, data: { sulfate: SO4, vfa: VFA, srb: X_SRB, h2s: H2S, co2: CO2 } });

            const mu = muMaxSRB * (SO4 / (Ks_SO4 + SO4)) * (VFA / (Ks_VFA + VFA));

            const dX_dt = (mu * X_SRB) - (kd * X_SRB);
            const dSO4_dt = - (1 / Y_SRB) * (mu * X_SRB);

            // SRB consume VFA (e.g. acetate) to reduce SO4. VFA oxidizes to CO2
            const dVFA_dt = dSO4_dt * 1.5;
            const dH2S_dt = -dSO4_dt * H2S_yield;
            const dCO2_dt = -dVFA_dt * 1.2; // 1 mg VFA produces approx 1.2 mg CO2

            X_SRB = Math.max(0, X_SRB + dX_dt * dt);
            SO4 = Math.max(0, SO4 + dSO4_dt * dt);
            VFA = Math.max(0, VFA + dVFA_dt * dt);
            H2S = Math.max(0, H2S + dH2S_dt * dt);
            CO2 = Math.max(0, CO2 + dCO2_dt * dt);

            t += dt;
        }
        return timeSeries;
    }

    /**
     * Run Microbially Influenced Corrosion (MIC)
     */
    static corrosionModel(inputs, parameters, dt = 1, tMax = 100) {
        let t = 0;
        const timeSeries = [];

        let thickness = inputs.initialWallThickness;
        let H2S = inputs.h2sConcentration;
        let acid = inputs.acidConcentration;
        let MIC_Microbes = inputs.microbialCount || 0; // cells or mg/L biofilm
        let flowVelocity = inputs.flowVelocity || 1.0;
        let pH = inputs.phLevel || 7.0;

        const kCorrosionRef = parameters.kCorrosionRef;
        const kCorrosion = arrheniusCorrection(kCorrosionRef, inputs.temperatureC, 25);

        // pH factor: lower pH = exponentially higher corrosion
        const pH_factor = Math.pow(10, 7.0 - pH);

        while (t <= tMax) {
            timeSeries.push({ time: t, data: { thickness: thickness, h2s: H2S, acid: acid, mic_activity: MIC_Microbes } });

            // Corrosion incorporates Abiotic (H2S + Acid + flow shear) + Biotic (MIC)
            const abioticRate = kCorrosion * pH_factor * ((H2S * 0.5) + acid) * (1 + 0.1 * flowVelocity);

            // Biofilm MIC contribution
            const bioticRate = kCorrosion * 0.05 * MIC_Microbes;

            const totalCorrosionRate = abioticRate + bioticRate;
            const dThick_dt = -totalCorrosionRate;

            thickness = Math.max(0, thickness + dThick_dt * dt);

            t += dt;
        }
        return timeSeries;
    }

    /**
     * Run Produced Water Biological Treatment
     */
    static producedWaterModel(inputs, parameters, dt = 1, tMax = 100) {
        let t = 0;
        const timeSeries = [];

        let BOD = inputs.initialBOD;
        let X = inputs.initialBiomass;
        let DO = inputs.initialDissolvedOxygen || 8.0;

        // Ensure inputs object has biocide/contact info (placeholder for impact)
        // If biocide is applied, it increases death rate
        const biocideDeathFactor = inputs.biocideConcentration ? inputs.biocideConcentration * 0.1 : 0;

        const muMax = arrheniusCorrection(parameters.muMaxRef, inputs.temperatureC, 20);
        const Ks_BOD = parameters.Ks_BOD;
        const Ks_DO = parameters.Ks_DO || 0.5;
        const Y = parameters.yieldCoefficient;
        const kd = parameters.decayRate + biocideDeathFactor;
        const kLa = parameters.kLa || 5.0;
        const DO_sat = 8.5;

        while (t <= tMax) {
            timeSeries.push({ time: t, data: { bod: BOD, biomass: X, dissolvedOxygen: DO } });

            const mu = muMax * (BOD / (Ks_BOD + BOD)) * (DO / (Ks_DO + DO));

            const dX_dt = (mu * X) - (kd * X);
            const dBOD_dt = - (1 / Y) * (mu * X);
            const oxygenDemand = -dBOD_dt * 1.5;
            const dDO_dt = (kLa * (DO_sat - DO)) - oxygenDemand;

            X = Math.max(0, X + dX_dt * dt);
            BOD = Math.max(0, BOD + dBOD_dt * dt);
            DO = Math.max(0, Math.min(DO_sat, DO + dDO_dt * dt));

            t += dt;
        }
        return timeSeries;
    }
}

module.exports = SimulationEngine;
