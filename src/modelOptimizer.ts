
export type ModelCandidate = {
  provider: string
  model: string
  inputPrice: number
  outputPrice: number
  qualityValidated: boolean
}

export type ModelComparison = {
  currentMonthlyCost: number
  alternativeMonthlyCost: number
  monthlySavings: number
  annualSavings: number
  savingsPercentage: number
  recommendation: string
}

export function compareModels(
  requests: number,
  inputTokens: number,
  outputTokens: number,
  currentInputPrice: number,
  currentOutputPrice: number,
  candidate: ModelCandidate,
): ModelComparison {
  const currentMonthlyCost =
    (requests * inputTokens / 1_000_000) * currentInputPrice +
    (requests * outputTokens / 1_000_000) * currentOutputPrice

  const alternativeMonthlyCost =
    (requests * inputTokens / 1_000_000) * candidate.inputPrice +
    (requests * outputTokens / 1_000_000) * candidate.outputPrice

  const monthlySavings =
    currentMonthlyCost - alternativeMonthlyCost

  const savingsPercentage =
    currentMonthlyCost > 0
      ? (monthlySavings / currentMonthlyCost) * 100
      : 0

  let recommendation = 'No cost reduction with this alternative.'

  if (monthlySavings > 0 && candidate.qualityValidated) {
    recommendation = 'Potential cost reduction. Quality has been marked as validated.'
  } else if (monthlySavings > 0) {
    recommendation = 'Cheaper alternative, but quality still needs validation.'
  } else if (monthlySavings < 0) {
    recommendation = 'This alternative costs more than the current model.'
  }

  return {
    currentMonthlyCost,
    alternativeMonthlyCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsPercentage,
    recommendation,
  }
}
