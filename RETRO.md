
# TokenPilot – Project Retrospective

## 1. What went well?

Building TokenPilot helped me understand how to develop a React and TypeScript application. I successfully created a user interface for comparing AI model costs and estimating possible savings. I also implemented workload persistence using localStorage. I learned to organize code into separate modules for cost calculations and model routing. The application builds successfully, and the initial automated test suite passes all eight tests.

## 2. What was the hardest challenge?

The most challenging part was implementing the cost optimization calculations and connecting them with the user interface. Understanding how input tokens, output tokens, requests, and model prices affect monthly costs required careful testing. I also faced issues with saving application results after refreshing the page. Debugging these problems improved my understanding of React state and browser storage.

## 3. What would I change with another week?

I would integrate a backend database, implement secure LLM-powered workload intake, and add structured JSON validation. I would also improve the model pricing data, add more comprehensive automated tests, and create shareable optimization reports. Finally, I would conduct real user interviews to understand customer requirements.

## 4. What did I learn?

I learned how to build a React application using TypeScript, use Vite, manage application state, persist data with localStorage, and write automated tests using Vitest. I also improved my understanding of deterministic cost calculations, model routing concepts, documentation, and production builds.

## 5. What are the biggest remaining risks?

The current application uses manually entered model pricing and simplified optimization assumptions. It does not yet have a connected LLM service or production backend. Therefore, estimated savings should not be treated as guaranteed results. Future development should include verified pricing, real quality benchmarks, secure backend services, and testing with actual users.
