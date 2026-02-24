/**
 * Arrhenius Temperature Correction
 * @param {number} rateRef Reference rate constant at T_ref
 * @param {number} tempC Current temperature in Celsius
 * @param {number} tempRefC Reference temperature in Celsius
 * @param {number} activationEnergy Activation energy in J/mol
 * @returns {number} Corrected rate constant
 */
const arrheniusCorrection = (rateRef, tempC, tempRefC, activationEnergy = 50000) => {
    const R = 8.314; // Universal gas constant J/(mol*K)
    const T = tempC + 273.15;
    const T_ref = tempRefC + 273.15;

    // k = kRef * exp[ (Ea / R) * (1/T_ref - 1/T) ]
    return rateRef * Math.exp((activationEnergy / R) * (1 / T_ref - 1 / T));
};

/**
 * Monod Kinetics for Microbial Growth
 * @param {number} muMax Maximum specific growth rate (1/hr)
 * @param {number} substrate Concentration of limiting substrate (mg/L)
 * @param {number} Ks Half-saturation constant (mg/L)
 * @returns {number} Specific growth rate mu (1/hr)
 */
const monodGrowth = (muMax, substrate, Ks) => {
    if (substrate <= 0) return 0;
    return muMax * (substrate / (Ks + substrate));
};

module.exports = {
    arrheniusCorrection,
    monodGrowth
};
