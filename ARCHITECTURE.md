# TokenPilot – Architecture

## 1. Project Overview

TokenPilot is a React and TypeScript web application designed to estimate and optimize Large Language Model (LLM) API costs.

## 2. Technology Stack

- React – User interface
- TypeScript – Application logic and type safety
- Vite – Development server and build tool
- Tailwind CSS – Styling
- Lucide React – Icons
- Browser Local Storage – Saving workload information

## 3. Application Structure

```text
tokenpilot/
├── public/
├── src/
│   ├── App.tsx
│   ├── modelOptimizer.ts
│   ├── routingEngine.ts
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── README.md
└── ARCHITECTURE.md
```

## 4. Main Modules

### App.tsx
Handles the user interface, workload inputs, calculator, results, and saved application state.

### modelOptimizer.ts
Calculates model costs, monthly savings, annual savings, and cost comparisons.

### routingEngine.ts
Evaluates quality-validated model alternatives and recommends a lower-cost option when available.

## 5. Data Flow

1. User enters AI workload details.
2. Application validates and stores the workload information.
3. The cost engine calculates current monthly spending.
4. The optimizer compares alternative models.
5. The routing engine identifies suitable lower-cost alternatives.
6. Results are displayed to the user.

## 6. Data Storage

Browser Local Storage is used to preserve workload information and calculation state across page refreshes.

## 7. Cost Calculation

Monthly cost is calculated using:

Input Cost = (Requests × Input Tokens / 1,000,000) × Input Price

Output Cost = (Requests × Output Tokens / 1,000,000) × Output Price

Total Monthly Cost = Input Cost + Output Cost

All prices are estimates based on values entered by the user.

## 8. Current Limitations

- No production backend is connected yet.
- No real AI-powered natural-language intake is implemented yet.
- No user authentication is implemented.
- Results are stored locally in the browser.
- Model prices are entered manually.
