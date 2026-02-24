const SimulationEngine = require('../src/engine/SimulationEngine');
const { arrheniusCorrection, monodGrowth } = require('../src/engine/kinetics');

describe('Simulation Engine Kinetics', () => {
    test('Arrhenius correction works properly', () => {
        const rateRef = 1.0;
        const tempRef = 25;
        const tempHigh = 35;

        const correctedHigh = arrheniusCorrection(rateRef, tempHigh, tempRef);
        expect(correctedHigh).toBeGreaterThan(rateRef); // Rate increases with temp
    });

    test('Monod kinetics behaves correctly', () => {
        const muMax = 0.5;
        const Ks = 10;

        expect(monodGrowth(muMax, 0, Ks)).toBe(0);
        expect(monodGrowth(muMax, 10, Ks)).toBe(0.25); // S = Ks -> muMax/2
        expect(monodGrowth(muMax, 1000, Ks)).toBeCloseTo(0.5); // S >> Ks -> muMax
    });
});

describe('Simulation Engine Runs', () => {
    test('biodegradationModel executes correctly', () => {
        const inputs = {
            initialHydrocarbons: 100,
            initialBiomass: 10,
            temperatureC: 25,
            oxygenIntrusionRate: 0.5
        };
        const parameters = {
            muMaxRef: 0.1,
            Ks: 10,
            yieldCoefficient: 0.5,
            decayRate: 0.01
        };

        const results = SimulationEngine.biodegradationModel(inputs, parameters, 1, 10);
        expect(results).toHaveLength(11);
        expect(results[0].data.hydrocarbons).toBe(100);
        expect(results[10].data.hydrocarbons).toBeLessThan(100);
        expect(results[10].data.biomass).toBeGreaterThan(10);
    });
});
