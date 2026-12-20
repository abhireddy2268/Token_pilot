# TokenPilot – Testing Documentation

## 1. Testing Overview

TokenPilot uses automated tests and production build checks to verify the cost optimization functionality.

The project uses Vitest for unit testing.

## 2. Testing Tools

- **Vitest:** Automated unit testing.
- **TypeScript:** Type checking.
- **Vite:** Production build verification.
- **GitHub Actions:** Continuous integration.

## 3. Unit Testing

The cost optimization module is tested to verify calculation behavior.

The test suite contains 8 automated tests.

Testing focuses on:
- Cost calculation logic.
- Model cost comparisons.
- Optimization calculations.
- Expected calculation results.

## 4. Test Execution

Run the following command in the project terminal:

```bash
npm test
```

**Observed result:** 8 tests passed successfully.

## 5. Production Build Testing

Run:

```bash
npm run build
```

**Observed result:** The TypeScript checks and Vite production build completed successfully.

## 6. Continuous Integration

The GitHub Actions workflow is located at:

`.github/workflows/ci.yml`

The workflow runs the following checks:

1. Install project dependencies.
2. Run automated tests.
3. Run the production build.

The workflow was observed completing successfully.

## 7. Manual Testing

The following application behavior was checked:

- Application loads in the browser.
- Workload information can be entered.
- Cost estimates are displayed.
- Optimization breakdowns are visible.
- Saved workload information persists using browser localStorage.
- The deployed application is accessible.

## 8. Lighthouse Results

Observed Lighthouse scores:

| Category | Score |
|---|---:|
| Performance | 97 |
| Accessibility | 100 |
| Best Practices | 100 |

Scores may vary between testing sessions and devices.

## 9. Testing Limitations

- No live LLM API integration testing has been performed.
- No backend lead-capture testing has been performed.
- Cost estimates depend on configured pricing assumptions.
- Automated tests cover the cost optimization logic, not every possible application interaction.

## 10. Conclusion

The automated tests, production build, CI workflow, and manual checks provide basic validation of the TokenPilot frontend application.