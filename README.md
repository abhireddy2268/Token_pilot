# TokenPilot – LLM Cost Optimizer

**Live Demo:** https://token-pilot-ashy.vercel.app/

**GitHub Repository:** https://github.com/abhireddy2268/Token_pilot

## 1. Project Overview

TokenPilot is a web application designed to help developers and businesses understand and optimize their Large Language Model (LLM) API costs.

It compares configured AI model prices, estimates monthly and annual spending, and provides possible cost-saving recommendations.

## 2. Key Features

- AI model cost comparison.
- Monthly and annual cost estimation.
- Estimated savings calculation.
- Model-routing recommendations.
- Optimization breakdowns.
- Workload information persistence using localStorage.
- Responsive user interface.
- Automated unit tests.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| TypeScript | Application logic |
| Vite | Development and build tool |
| Tailwind CSS | Styling |
| Lucide React | Icons |
| Vitest | Unit testing |
| localStorage | Workload persistence |
| GitHub | Version control |
| Vercel | Deployment |

## 4. Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/abhireddy2268/Token_pilot.git
```

Navigate to the project folder:

```bash
cd Token_pilot
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## 5. Testing

Run automated tests:

```bash
npm test
```

Run the production build:

```bash
npm run build
```

The current unit test suite contains 8 passing tests for the cost optimization logic.

## 6. Project Structure

```text
tokenpilot/
├── public/
├── src/
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   ├── main.tsx
│   ├── modelOptimizer.ts
│   ├── modelOptimizer.test.ts
│   └── routingEngine.ts
├── .github/
│   └── workflows/
│       └── ci.yml
├── ARCHITECTURE.md
├── BUILD_LOG.md
├── CUSTOMER_CONVERSATIONS.md
├── GTM.md
├── LANDING_COPY.md
├── METRICS.md
├── MODEL_TIERS.md
├── PRICING_SOURCES.md
├── PROMPTS.md
├── RETRO.md
├── TESTS.md
├── UNIT_ECONOMICS.md
└── README.md
```

## 7. Deployment

The application is deployed using Vercel.

**Live Application:** https://token-pilot-ashy.vercel.app/

## 8. Current Limitations

- Pricing values are configured assumptions and are not fetched live.
- Live LLM API integration is not implemented.
- Backend lead capture is not implemented.
- Public shareable report generation is not implemented.
- Cost estimates are indicative and may differ from actual provider billing.

## 9. Future Improvements

- Live AI provider pricing updates.
- Real LLM API integration.
- Backend services and lead capture.
- Shareable cost reports.
- CSV export.
- More comprehensive automated testing.

## 10. Author

Developed as a Web Development Intern Round 1 take-home assignment.

**Project Name:** TokenPilot  
**Category:** LLM Cost Optimization  
**Status:** Frontend application deployed successfully.