# TokenPilot – Pricing Sources

## 1. Purpose

This document records official pricing references for major LLM providers. These sources can be used to review and update model input-token and output-token pricing.

## 2. Official Provider Pricing References

| Provider | Official Pricing Page |
|---|---|
| OpenAI | https://openai.com/api/pricing/ |
| Anthropic | https://www.anthropic.com/pricing |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral AI | https://mistral.ai/pricing |
| Cohere | https://cohere.com/pricing |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing |

## 3. Pricing Information to Track

For every model, the following information should be recorded:

- Provider name
- Model name
- Input-token price
- Output-token price
- Pricing unit and currency
- Date the pricing was checked
- Official source URL

## 4. Pricing Assumptions

TokenPilot uses configured pricing values for its cost estimation and model comparison calculations.

The application does not currently fetch live pricing from provider APIs. Therefore:

- Displayed costs are estimates.
- Provider prices may change over time.
- Actual billing may differ because of usage, discounts, caching, and other provider-specific conditions.
- Pricing values should be checked against the official provider pages before production use.

## 5. Update Process

1. Visit the official provider pricing page.
2. Select the exact model being reviewed.
3. Record input and output prices separately.
4. Record the date of verification.
5. Update the application's configured pricing values.
6. Run the automated tests and production build.

## 6. Disclaimer

All pricing references are provided for research and estimation purposes. Users should verify current prices directly with their selected AI provider before making purchasing or infrastructure decisions.