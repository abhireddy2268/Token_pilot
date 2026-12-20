
export type RoutingWorkload = {
  id: string
  provider: string
  model: string
  requests: number
  inputTokens: number
  outputTokens: number
  inputPrice: number
  outputPrice: number
  taskType: string
  qualityRequirement: string
}

export type RoutingCandidate = {
  provider: string
  model: string
  inputPrice: number
  outputPrice: number
  qualityValidated: boolean
}

export type RoutingResult = {
  selectedProvider: string
  selectedModel: string
  currentMonthlyCost: number
  recommendedMonthlyCost: number
  monthlySavings: number
  annualSavings: number
  recommendation: string
}

function calculateMonthlyCost(
  workload: RoutingWorkload,
  inputPrice: number,
  outputPrice: number,
): number {
  const inputCost =
    (workload.requests * workload.inputTokens / 1_000_000) *
    inputPrice

  const outputCost =
    (workload.requests * workload.outputTokens / 1_000_000) *
    outputPrice

  return inputCost + outputCost
}

export function recommendModelRoute(
  workload: RoutingWorkload,
  candidates: RoutingCandidate[],
): RoutingResult {
  const currentMonthlyCost = calculateMonthlyCost(
    workload,
    workload.inputPrice,
    workload.outputPrice,
  )

  let bestCandidate: RoutingCandidate = {
    provider: workload.provider,
    model: workload.model,
    inputPrice: workload.inputPrice,
    outputPrice: workload.outputPrice,
    qualityValidated: true,
  }

  let bestCost = currentMonthlyCost

  for (const candidate of candidates) {
    if (!candidate.qualityValidated) {
      continue
    }

    const candidateCost = calculateMonthlyCost(
      workload,
      candidate.inputPrice,
      candidate.outputPrice,
    )

    if (candidateCost < bestCost) {
      bestCost = candidateCost
      bestCandidate = candidate
    }
  }

  const monthlySavings = currentMonthlyCost - bestCost

  return {
    selectedProvider: bestCandidate.provider,
    selectedModel: bestCandidate.model,
    currentMonthlyCost,
    recommendedMonthlyCost: bestCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    recommendation:
      monthlySavings > 0
        ? 'A lower-cost model with validated quality is available.'
        : 'Keep the current model. No cheaper quality-validated alternative was found.',
  }
}
