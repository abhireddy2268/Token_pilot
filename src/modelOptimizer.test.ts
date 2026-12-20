
import { describe, it, expect } from 'vitest'
import { compareModels } from './modelOptimizer'

const candidate = {
  provider: 'OpenAI',
  model: 'GPT-4.1 mini',
  inputPrice: 1,
  outputPrice: 5,
  qualityValidated: true,
}

describe('Model Optimizer Tests', () => {
  it('calculates current monthly cost correctly', () => {
    const result = compareModels(10000, 1000, 500, 2, 10, candidate)
    expect(result.currentMonthlyCost).toBe(70)
  })

  it('calculates alternative monthly cost correctly', () => {
    const result = compareModels(10000, 1000, 500, 2, 10, candidate)
    expect(result.alternativeMonthlyCost).toBe(35)
  })

  it('calculates monthly savings correctly', () => {
    const result = compareModels(10000, 1000, 500, 2, 10, candidate)
    expect(result.monthlySavings).toBe(35)
  })

  it('calculates annual savings correctly', () => {
    const result = compareModels(10000, 1000, 500, 2, 10, candidate)
    expect(result.annualSavings).toBe(420)
  })

  it('calculates savings percentage correctly', () => {
    const result = compareModels(10000, 1000, 500, 2, 10, candidate)
    expect(result.savingsPercentage).toBe(50)
  })

  it('recommends quality-validated cheaper models', () => {
    const result = compareModels(10000, 1000, 500, 2, 10, candidate)
    expect(result.recommendation).toContain('Quality has been marked as validated')
  })

  it('warns when cheaper model quality is not validated', () => {
    const result = compareModels(10000, 1000, 500, 2, 10, {
      ...candidate,
      qualityValidated: false,
    })
    expect(result.recommendation).toContain('quality still needs validation')
  })

  it('returns zero savings percentage when current cost is zero', () => {
    const result = compareModels(10000, 1000, 500, 0, 0, candidate)
    expect(result.savingsPercentage).toBe(0)
  })
})
