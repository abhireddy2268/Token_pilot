# TokenPilot – Prompts

## 1. Purpose

This document describes the prompt approach for collecting workload information and helping users understand LLM cost optimization.

## 2. Workload Information

The application uses structured workload inputs such as:

- AI provider and model
- Monthly input tokens
- Monthly output tokens
- Type of task
- Required quality level
- Repeated prompt or prefix usage
- Batch processing eligibility

These inputs help estimate costs and identify possible optimization opportunities.

## 3. Example Workload Intake Prompt

The following is an example prompt that could be used by an AI assistant to collect workload information:

"You are an AI workload assistant. Help the user describe their LLM API usage. Ask for the provider, model, monthly input tokens, monthly output tokens, task type, and required quality level. Organize the information into a structured format. If information is missing or unclear, ask the user to confirm it. Never invent usage values or pricing."

## 4. Structured Output Example

A structured workload record may contain:

- Provider
- Model
- Input token usage
- Output token usage
- Task category
- Quality requirement
- Caching eligibility
- Batch processing eligibility

The application uses workload information for its cost estimation and optimization calculations.

## 5. Validation and User Review

Before calculations, workload information should be checked for missing or invalid values.

Users should review the entered information and correct mistakes before relying on the estimated results.

## 6. Fallback Approach

If AI-based workload intake is unavailable, users can enter their workload details manually through the application interface.

The current TokenPilot implementation uses manual workload inputs and deterministic calculations. It does not currently connect to a live LLM API for prompt processing.

## 7. Important Limitations

- Example prompts are documentation examples.
- AI-based intake is not currently implemented as a live integration.
- Results depend on the workload information entered by the user.
- Cost estimates use configured pricing assumptions.

## 8. Conclusion

A structured prompt approach can make workload collection clearer and more consistent. TokenPilot currently provides a manual input workflow for collecting the information needed for cost estimation.