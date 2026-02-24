# BioFlowSim Backend

Production-grade Node.js backend for the "Biochemical Process & Environmental Risk Simulator for Oil & Gas" platform.

## Architecture
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose)
- **Engine**: Custom Euler-integration mathematical engine implementing Monod kinetics and Arrhenius thermal-dependence models.
- **Risk System**: Maps kinetic simulations directly into deterministic risk categories.

## Folder Structure
```text
.
├── src/
│   ├── config/          # Configurations (DB, etc.)
│   ├── controllers/     # Route logic
│   ├── engine/          # Math integrations & risk derivations
│   ├── middlewares/     # Error handlers, rate limiters, auth
│   ├── models/          # Mongoose DB schemas
│   ├── routes/          # API route definitions
│   ├── app.js           # Express app setup
│   └── server.js        # Main entry point
├── tests/               # Jest Unit Testing module
├── Dockerfile           # Production build manifest
└── package.json         # Dependencies & scripts
```

## Setup & Running Environment
1. Ensure MongoDB is running locally (or provide an Atlas URI).
2. Install modules:
   ```bash
   npm install
   ```
3. Run Development server:
   ```bash
   npm run dev
   ```
4. Run Production server:
   ```bash
   npm start
   ```
5. Test:
   ```bash
   npm test
   ```

## Mathematical Models
- **Monod Kinetics**: μ = μ_max * [S] / (K_s + [S])
- **Arrhenius Equation**: k = k_ref * e^[ (E_act / R) * (1/T_ref - 1/T) ]
- **Integration**: Explicit numerical Euler method applied over differential state updates `Δt`.
- **Validation**: Strict physical and scientific bounds on inputs using JOI.
- **Risk Evaluation**: Quantitative scores computed natively inside isolated simulations combined with dynamic configuration thresholds tied directly to the `Project` definition.

### Processes
1. **biodegradationModel()**: Dual-Monod for hydrocarbon removal using O2 and limiting substrates.
2. **souringModel()**: Computes H2S and CO2 synthesis (acid gas formation) via SRB metabolism.
3. **corrosionModel()**: Microbially Influenced Corrosion (MIC) integrating abiotic components (flow, pH) and biotic biofilm impacts.
4. **producedWaterModel()**: BOD removal linked with biocidal decay and O2 aeration limitations.

## API endpoints

### Projects
- `POST /projects` - Create a project setup
- `GET /projects` - List all projects
- `GET /projects/:id` - Fetch single project

### Simulations (Run models)
- `POST /simulate/biodegradation`
- `POST /simulate/souring`
- `POST /simulate/corrosion`
- `POST /simulate/produced-water`
