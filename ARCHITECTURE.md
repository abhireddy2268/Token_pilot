# TokenPilot – Architecture

## 1. Project Overview

TokenPilot is a React and TypeScript web application designed to help users understand and optimize their Large Language Model (LLM) API costs.

The application compares AI model pricing, estimates monthly costs, and provides cost-saving recommendations based on workload information.

## 2. Technology Stack

- Frontend: React
- Programming Language: TypeScript
- Build Tool: Vite
- Styling: Tailwind CSS
- Icons: Lucide React
- Testing: Vitest
- Data Persistence: Browser localStorage
- Deployment: Vercel
- Version Control: Git and GitHub

## 3. Application Structure

- `src/App.tsx` – Main application interface and user interactions.
- `src/modelOptimizer.ts` – Model cost comparison and optimization calculations.
- `src/routingEngine.ts` – Model routing recommendations.
- `src/modelOptimizer.test.ts` – Automated tests for cost optimization logic.
- `src/App.css` – Application component styling.
- `src/index.css` – Global styling.
- `src/main.tsx` – Application entry point.
- `public/` – Static assets.
- `.github/workflows/ci.yml` – Continuous integration workflow.

## 4. Application Flow

1. The user enters workload and AI usage information.
2. The application processes the provided inputs.
3. The cost optimization module estimates current and optimized costs.
4. The routing engine recommends suitable model options.
5. The application displays estimated savings and optimization details.
6. Workload information is stored in browser localStorage for persistence.

## 5. Core Modules

### Model Optimizer

The model optimizer compares model costs and calculates estimated savings using workload information and pricing assumptions.

### Routing Engine

The routing engine evaluates available model candidates and recommends suitable options based on cost and quality considerations.

### User Interface

The React interface provides workload inputs, cost calculations, recommendations, and optimization results.

### Data Persistence

Browser localStorage is used to retain saved workload information between page visits.

## 6. Testing and Deployment

Vitest is used to test the cost optimization logic. The project also uses a production build check through Vite and TypeScript.

The application is deployed using Vercel and the source code is maintained in GitHub.

## 7. Current Limitations

- Cost estimates depend on configured pricing assumptions.
- Live LLM API integration is not implemented.
- Backend lead capture is not implemented.
- Public shareable report generation is not implemented.
- Results are estimates and should be validated against actual provider billing.

## 8. Conclusion

TokenPilot demonstrates a modular frontend architecture for estimating LLM costs, comparing models, and suggesting optimization opportunities.