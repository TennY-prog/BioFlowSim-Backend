const RiskEngine = require('../src/engine/RiskEngine');

describe('Risk Assessment Engine', () => {
    test('Biodegradation returns correct category', () => {
        const HighRiskState = { hydrocarbons: 300 };
        const LowRiskState = { hydrocarbons: 20 };

        const riskHigh = RiskEngine.assessBiodegradation(HighRiskState);
        expect(riskHigh.environmental.category).toBe('High');

        const riskLow = RiskEngine.assessBiodegradation(LowRiskState);
        expect(riskLow.environmental.category).toBe('Low');
    });

    test('Souring Risk logic works', () => {
        const state = { h2s: 50 };
        const risk = RiskEngine.assessSouring(state);

        expect(risk.safety.category).toBe('High');
        expect(risk.corrosion.category).toBe('High'); // Assuming threshold 15,30 -> 50/15=3.33 -> <15 < 30 High
    });
});
