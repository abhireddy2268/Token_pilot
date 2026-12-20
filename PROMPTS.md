# TokenPilot – AI Prompts

## Purpose

This document defines the planned prompts for converting plain-English workload descriptions into structured data.

## 1. Workload Extraction Prompt

### System Prompt

You are an AI workload configuration assistant.

Your task is to understand a user's description of their AI API usage and extract workload information into structured JSON.

Only use information explicitly provided by the user.

Do not invent missing values. Use null for missing information.

### User Prompt Example

"I use GPT-4.1 for 10,000 requests per month. Each request uses 1,000 input tokens and 500 output tokens. The task is code generation and quality must be high."

### Expected JSON Structure

```json
{
  "provider": "OpenAI",
  "model": "GPT-4.1",
  "requests": 10000,
  "inputTokens": 1000,
  "outputTokens": 500,
  "taskType": "Code generation",
  "qualityRequirement": "High"
}
```

## 2. Validation Rules

The application should validate extracted data before calculation.

- Provider must be supported.
- Model name must be provided.
- Requests must be a positive number.
- Input and output token counts must be valid numbers.
- Task type must be identified or requested.
- Quality requirement must be identified or requested.
- Missing values must be shown to the user.

## 3. User Review

Before calculating costs:

1. Display extracted workload information.
2. Highlight inferred or missing values.
3. Allow users to edit the information.
4. Ask the user to confirm the values.
5. Calculate only after confirmation.

## 4. Error Handling

If AI extraction fails:

- Show a clear error message.
- Allow manual workload entry.
- Never calculate using invalid data.
- Do not silently replace missing values with invented values.

## 5. Current Implementation Status

The current TokenPilot application uses manual workload input.

AI-powered natural-language extraction and structured JSON validation are planned features and are not yet connected to an LLM API.
