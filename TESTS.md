
# TokenPilot – Automated Tests

## Test Framework
Vitest is used for automated testing.

Run tests using:

```bash
npm test
```

## Current Test Coverage

The project currently contains 8 automated tests.

### Cost Engine Tests

1. Checks current monthly AI cost calculation.
2. Checks alternative model monthly cost calculation.
3. Checks monthly savings calculation.
4. Checks annual savings calculation.
5. Checks savings percentage calculation.

### Recommendation Tests

6. Checks recommendations for cheaper models marked as quality validated.
7. Checks warnings for cheaper models whose quality is not validated.

### Edge Case Test

8. Checks that savings percentage returns zero when current model cost is zero.

## Latest Test Result

- Test framework: Vitest
- Total tests: 8
- Passed: 8
- Failed: 0

## Limitations

The current tests cover deterministic cost calculations and recommendation logic.

LLM-powered workload extraction and JSON schema validation are not yet integrated. Therefore, these tests do not claim to verify a live LLM integration.

## Future Testing

- Add workload input validation tests.
- Add structured JSON validation tests.
- Add caching and batch optimization tests.
- Add integration tests when LLM and backend services are connected.
- Add end-to-end tests for the complete user workflow.
