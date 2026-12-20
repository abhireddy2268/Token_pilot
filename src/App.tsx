
import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowRight, BarChart3, Check, ChevronRight, Cpu,
  Menu, ShieldCheck, Sparkles, Zap, Trash2, Calculator,
  Route, Trophy,
} from 'lucide-react'
import { compareModels } from './modelOptimizer'
import { recommendModelRoute } from './routingEngine'

type Workload = {
  id: number
  provider: string
  model: string
  requests: number
  inputTokens: number
  outputTokens: number
  inputPrice: number
  outputPrice: number
  taskType: string
  qualityRequirement: string
  repeatedPrefixShare: number
  batchEligibleShare: number
  cacheDiscount: number
  batchDiscount: number
}

type AlternativeModel = {
  provider: string
  model: string
  inputPrice: number
  outputPrice: number
  qualityValidated: boolean
}

const providers = [
  'OpenAI',
  'Anthropic',
  'Google Gemini',
  'Mistral',
  'DeepSeek',
  'Hosted Open-Weight Provider',
]

const createCandidates = (): AlternativeModel[] =>
  Array.from({ length: 3 }, () => ({
    provider: 'OpenAI',
    model: '',
    inputPrice: 0,
    outputPrice: 0,
    qualityValidated: false,
  }))

const createWorkload = (id: number): Workload => ({
  id,
  provider: 'OpenAI',
  model: '',
  requests: 10000,
  inputTokens: 1000,
  outputTokens: 500,
  inputPrice: 0,
  outputPrice: 0,
  taskType: 'General chat',
  qualityRequirement: 'Medium',
  repeatedPrefixShare: 0,
  batchEligibleShare: 0,
  cacheDiscount: 0,
  batchDiscount: 0,
})

const money = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 4,
  }).format(Number.isFinite(value) ? value : 0)

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [workloads, setWorkloads] = useState<Workload[]>([
    createWorkload(1),
  ])
  const [saved, setSaved] = useState(false)
  const [showResults, setShowResults] = useState(
    () => localStorage.getItem('tokenpilot-results') === 'true'
  )
  const [alternatives, setAlternatives] = useState<
    Record<number, AlternativeModel[]>
  >({})

  useEffect(() => {
    setSaved(localStorage.getItem('tokenpilot-workloads') !== null)

    const stored = localStorage.getItem('tokenpilot-workloads')
    const storedAlternatives = localStorage.getItem('tokenpilot-alternatives')

    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWorkloads(
            parsed.map((item, index) => ({
              ...createWorkload(item.id ?? index + 1),
              ...item,
            })),
          )
        }
      } catch {
        localStorage.removeItem('tokenpilot-workloads')
      }
    }

    if (storedAlternatives) {
      try {
        const parsed = JSON.parse(storedAlternatives)
        if (parsed && typeof parsed === 'object') {
          setAlternatives(parsed)
        }
      } catch {
        localStorage.removeItem('tokenpilot-alternatives')
      }
    }
  }, [])

  const updateWorkload = (
    id: number,
    field: keyof Workload,
    value: string | number,
  ) => {
    setWorkloads((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    )
    setSaved(false)
    setShowResults(false)
    localStorage.removeItem('tokenpilot-results')
  }

  const updateAlternative = (
    workloadId: number,
    candidateIndex: number,
    field: keyof AlternativeModel,
    value: string | number | boolean,
  ) => {
    setAlternatives((current) => {
      const candidates = [
        ...(current[workloadId] ?? createCandidates()),
      ]

      candidates[candidateIndex] = {
        ...candidates[candidateIndex],
        [field]: value,
      }

      const updated = {
        ...current,
        [workloadId]: candidates,
      }

      localStorage.setItem(
        'tokenpilot-alternatives',
        JSON.stringify(updated),
      )

      return updated
    })

    setSaved(false)
    setShowResults(false)
    localStorage.removeItem('tokenpilot-results')
  }

  const getCandidates = (workloadId: number): AlternativeModel[] => {
    const stored = alternatives[workloadId]

    if (!Array.isArray(stored)) return createCandidates()

    return Array.from({ length: 3 }, (_, index) => ({
      ...createCandidates()[index],
      ...(stored[index] ?? {}),
      qualityValidated: stored[index]?.qualityValidated === true,
    }))
  }

  const getValidCandidates = (workloadId: number) =>
    getCandidates(workloadId).filter(
      (candidate) =>
        candidate.model.trim() !== '' &&
        Number.isFinite(candidate.inputPrice) &&
        Number.isFinite(candidate.outputPrice) &&
        candidate.inputPrice >= 0 &&
        candidate.outputPrice >= 0 &&
        (candidate.inputPrice > 0 || candidate.outputPrice > 0),
    )

  const addWorkload = () => {
    const id = Date.now()
    setWorkloads((current) => [...current, createWorkload(id)])
    setSaved(false)
    setShowResults(false)
    localStorage.removeItem('tokenpilot-results')
  }

  const removeWorkload = (id: number) => {
    setWorkloads((current) => current.filter((item) => item.id !== id))

    setAlternatives((current) => {
      const updated = { ...current }
      delete updated[id]
      localStorage.setItem(
        'tokenpilot-alternatives',
        JSON.stringify(updated),
      )
      return updated
    })

    setSaved(false)
    setShowResults(false)
    localStorage.removeItem('tokenpilot-results')
  }

  const calculateCost = (item: Workload) => {
    const inputCost =
      (item.requests * item.inputTokens / 1000000) * item.inputPrice

    const outputCost =
      (item.requests * item.outputTokens / 1000000) * item.outputPrice

    return {
      inputCost,
      outputCost,
      totalCost: inputCost + outputCost,
    }
  }

  const calculateOptimization = (item: Workload) => {
    const current = calculateCost(item)

    const cacheSavings =
      current.inputCost *
      (item.repeatedPrefixShare / 100) *
      (item.cacheDiscount / 100)

    const remainingCost = current.totalCost - cacheSavings

    const batchSavings =
      remainingCost *
      (item.batchEligibleShare / 100) *
      (item.batchDiscount / 100)

    const totalSavings = cacheSavings + batchSavings

    return {
      currentCost: current.totalCost,
      cacheSavings,
      batchSavings,
      totalSavings,
      optimizedCost: Math.max(0, current.totalCost - totalSavings),
    }
  }

  const totalMonthlyCost = workloads.reduce(
    (total, item) => total + calculateCost(item).totalCost,
    0,
  )

  const totalOptimization = workloads.reduce(
    (total, item) => {
      const result = calculateOptimization(item)
      return {
        cacheSavings: total.cacheSavings + result.cacheSavings,
        batchSavings: total.batchSavings + result.batchSavings,
        totalSavings: total.totalSavings + result.totalSavings,
        optimizedCost: total.optimizedCost + result.optimizedCost,
      }
    },
    {
      cacheSavings: 0,
      batchSavings: 0,
      totalSavings: 0,
      optimizedCost: 0,
    },
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const valid = workloads.every(
      (item) =>
        item.model.trim() !== '' &&
        Number.isFinite(item.requests) &&
        item.requests > 0 &&
        Number.isFinite(item.inputTokens) &&
        item.inputTokens >= 0 &&
        Number.isFinite(item.outputTokens) &&
        item.outputTokens >= 0 &&
        Number.isFinite(item.inputPrice) &&
        item.inputPrice >= 0 &&
        Number.isFinite(item.outputPrice) &&
        item.outputPrice >= 0 &&
        item.repeatedPrefixShare >= 0 &&
        item.repeatedPrefixShare <= 100 &&
        item.batchEligibleShare >= 0 &&
        item.batchEligibleShare <= 100 &&
        item.cacheDiscount >= 0 &&
        item.cacheDiscount <= 100 &&
        item.batchDiscount >= 0 &&
        item.batchDiscount <= 100,
    )

    if (!valid) {
      alert('Please check your workload values and percentage fields.')
      return
    }

    localStorage.setItem(
      'tokenpilot-workloads',
      JSON.stringify(workloads),
    )
    localStorage.setItem('tokenpilot-results', 'true')
    setSaved(true)
    setShowResults(true)
  }

  return (
    <main className="min-h-screen bg-[#080d0c] text-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <a href="#" className="flex items-center gap-2 text-xl font-bold">
          <div className="rounded-xl bg-emerald-400 p-2 text-black">
            <Cpu size={22} />
          </div>
          Token<span className="text-emerald-400">Pilot</span>
        </a>

        <div className="hidden items-center gap-8 text-sm text-gray-300 md:flex">
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#how-it-works" className="hover:text-white">How it works</a>
          <a href="#analyze" className="hover:text-white">Calculator</a>
        </div>

        <a
          href="#analyze"
          className="hidden rounded-full bg-emerald-400 px-5 py-3 text-sm font-bold text-black md:block"
        >
          Analyze my costs <ArrowRight className="ml-2 inline" size={16} />
        </a>

        <button
          type="button"
          className="md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <Menu />
        </button>
      </nav>

      {menuOpen && (
        <div className="flex flex-col gap-4 border-t border-white/10 px-6 py-5 text-gray-300 md:hidden">
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#analyze" onClick={() => setMenuOpen(false)}>Calculator</a>
        </div>
      )}

      <section className="relative overflow-hidden px-6 pb-24 pt-24 text-center">
        <div className="pointer-events-none absolute left-1/2 top-20 -z-0 h-80 w-80 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="relative mx-auto max-w-4xl">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-4 py-2 text-sm text-emerald-300">
            <Sparkles size={15} /> Smarter AI spending starts here
          </div>

          <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl">
            Stop overpaying<br />for <span className="text-emerald-400">AI APIs.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-gray-300">
            Discover cheaper AI models, optimize your API usage,
            and reduce your LLM costs without compromising quality.
          </p>

          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <a href="#analyze" className="rounded-xl bg-emerald-400 px-7 py-4 font-bold text-black">
              Calculate my savings <ArrowRight className="ml-2 inline" size={18} />
            </a>
            <a href="#how-it-works" className="rounded-xl border border-white/15 px-7 py-4 font-semibold">
              See how it works
            </a>
          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-5 text-sm text-gray-300">
            <span><Check className="mr-1 inline text-emerald-400" size={16} /> Free to use</span>
            <span><Check className="mr-1 inline text-emerald-400" size={16} /> No login required</span>
            <span><Check className="mr-1 inline text-emerald-400" size={16} /> Transparent estimates</span>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-12 text-center">
          <p className="font-semibold text-emerald-400">WHY TOKENPILOT?</p>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">Make every AI token count.</h2>
          <p className="mt-4 text-gray-300">Find opportunities to optimize your AI infrastructure.</p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: <BarChart3 />, title: 'Cost intelligence', desc: 'Understand where your LLM budget goes with a clear cost breakdown.' },
            { icon: <Zap />, title: 'Smart model routing', desc: 'Discover smaller models that can handle suitable workloads.' },
            { icon: <ShieldCheck />, title: 'Transparent savings', desc: 'See estimated savings with clear assumptions and pricing sources.' },
          ].map((feature) => (
            <div key={feature.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-7">
              <div className="mb-5 inline-flex rounded-xl bg-emerald-400/10 p-3 text-emerald-400">{feature.icon}</div>
              <h3 className="text-xl font-bold">{feature.title}</h3>
              <p className="mt-3 leading-7 text-gray-300">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="border-y border-white/10 bg-white/[0.02] px-6 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <p className="font-semibold text-emerald-400">SIMPLE PROCESS</p>
          <h2 className="mt-3 text-3xl font-bold">Three steps to smarter spending.</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              ['01', 'Describe your workload', 'Enter your models, usage and token estimates.'],
              ['02', 'Analyze your costs', 'Compare pricing and optimization opportunities.'],
              ['03', 'Discover your savings', 'Get a detailed report with practical recommendations.'],
            ].map(([number, title, description]) => (
              <div key={number} className="text-left">
                <div className="text-4xl font-bold text-emerald-400">{number}</div>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 leading-7 text-gray-300">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="analyze" className="px-6 py-24">
        <div className="mx-auto max-w-4xl rounded-3xl border border-emerald-400/20 bg-emerald-400/[0.04] p-6 md:p-12">
          <div className="text-center">
            <div className="mx-auto inline-flex rounded-2xl bg-emerald-400/10 p-4 text-emerald-400">
              <Calculator size={32} />
            </div>
            <h2 className="mt-6 text-3xl font-bold">AI Cost Calculator</h2>
            <p className="mt-3 text-gray-300">Add your models, monthly usage and published API prices.</p>
          </div>

          <form className="mt-10 space-y-8" onSubmit={handleSubmit}>
            {workloads.map((workload, index) => (
              <div key={workload.id} className="rounded-2xl border border-white/10 bg-black/30 p-5 md:p-7">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="text-lg font-bold">Workload {index + 1}</h3>
                  {workloads.length > 1 && (
                    <button type="button" onClick={() => removeWorkload(workload.id)} className="flex items-center gap-2 text-sm text-red-400">
                      <Trash2 size={16} /> Remove
                    </button>
                  )}
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor={`provider-${workload.id}`} className="mb-2 block text-sm text-gray-300">AI Provider</label>
                    <select id={`provider-${workload.id}`} value={workload.provider} onChange={(e) => updateWorkload(workload.id, 'provider', e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#101a17] p-4 text-white">
                      {providers.map((provider) => <option key={provider}>{provider}</option>)}
                    </select>
                  </div>

                  <div>
                    <label htmlFor={`model-${workload.id}`} className="mb-2 block text-sm text-gray-300">Model name</label>
                    <input id={`model-${workload.id}`} required value={workload.model} onChange={(e) => updateWorkload(workload.id, 'model', e.target.value)} placeholder="Example: GPT-4.1" className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white outline-none focus:border-emerald-400" />
                  </div>

                  <div>
                    <label htmlFor={`requests-${workload.id}`} className="mb-2 block text-sm text-gray-300">Requests per month</label>
                    <input id={`requests-${workload.id}`} required type="number" min="1" value={workload.requests} onChange={(e) => updateWorkload(workload.id, 'requests', Number(e.target.value))} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white" />
                  </div>

                  <div>
                    <label htmlFor={`input-tokens-${workload.id}`} className="mb-2 block text-sm text-gray-300">Input tokens per request</label>
                    <input id={`input-tokens-${workload.id}`} required type="number" min="0" value={workload.inputTokens} onChange={(e) => updateWorkload(workload.id, 'inputTokens', Number(e.target.value))} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white" />
                  </div>

                  <div>
                    <label htmlFor={`output-tokens-${workload.id}`} className="mb-2 block text-sm text-gray-300">Output tokens per request</label>
                    <input id={`output-tokens-${workload.id}`} required type="number" min="0" value={workload.outputTokens} onChange={(e) => updateWorkload(workload.id, 'outputTokens', Number(e.target.value))} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white" />
                  </div>
                </div>

                <div className="mt-7 border-t border-white/10 pt-6">
                  <h4 className="mb-4 font-semibold text-emerald-400">Workload requirements</h4>
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label htmlFor={`task-type-${workload.id}`} className="mb-2 block text-sm text-gray-300">Task Type</label>
                      <select id={`task-type-${workload.id}`} value={workload.taskType} onChange={(e) => updateWorkload(workload.id, 'taskType', e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#101a17] p-4 text-white">
                        <option>General chat</option>
                        <option>Code generation</option>
                        <option>Summarization</option>
                        <option>Data extraction</option>
                        <option>Classification</option>
                        <option>Reasoning</option>
                        <option>Content generation</option>
                        <option>Translation</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor={`quality-${workload.id}`} className="mb-2 block text-sm text-gray-300">Quality Requirement</label>
                      <select id={`quality-${workload.id}`} value={workload.qualityRequirement} onChange={(e) => updateWorkload(workload.id, 'qualityRequirement', e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#101a17] p-4 text-white">
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                        <option>Very high</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor={`repeated-prefix-${workload.id}`} className="mb-2 block text-sm text-gray-300">Repeated-Prefix Share (%)</label>
                      <input id={`repeated-prefix-${workload.id}`} required type="number" min="0" max="100" value={workload.repeatedPrefixShare} onChange={(e) => updateWorkload(workload.id, 'repeatedPrefixShare', Number(e.target.value))} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white" />
                      <p className="mt-2 text-xs text-gray-300">Percentage of input tokens repeated across requests.</p>
                    </div>

                    <div>
                      <label htmlFor={`batch-eligible-${workload.id}`} className="mb-2 block text-sm text-gray-300">Batch-Eligible Share (%)</label>
                      <input id={`batch-eligible-${workload.id}`} required type="number" min="0" max="100" value={workload.batchEligibleShare} onChange={(e) => updateWorkload(workload.id, 'batchEligibleShare', Number(e.target.value))} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white" />
                      <p className="mt-2 text-xs text-gray-300">Percentage of requests that can be processed in batches.</p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 border-t border-white/10 pt-6">
                  <h4 className="mb-4 font-semibold text-emerald-400">Optimization assumptions</h4>
                  <p className="mb-4 text-xs leading-6 text-gray-300">
                    Enter the verified discount available for your provider and model.
                    Leave at 0% if you have not confirmed a discount.
                  </p>
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label htmlFor={`cache-discount-${workload.id}`} className="mb-2 block text-sm text-gray-300">Cache discount (%)</label>
                      <input id={`cache-discount-${workload.id}`} required type="number" min="0" max="100" value={workload.cacheDiscount} onChange={(e) => updateWorkload(workload.id, 'cacheDiscount', Number(e.target.value))} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white" />
                      <p className="mt-2 text-xs text-gray-300">Discount applied to repeated input tokens only.</p>
                    </div>
                    <div>
                      <label htmlFor={`batch-discount-${workload.id}`} className="mb-2 block text-sm text-gray-300">Batch discount (%)</label>
                      <input id={`batch-discount-${workload.id}`} required type="number" min="0" max="100" value={workload.batchDiscount} onChange={(e) => updateWorkload(workload.id, 'batchDiscount', Number(e.target.value))} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white" />
                      <p className="mt-2 text-xs text-gray-300">Discount applied to eligible remaining spend.</p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 border-t border-white/10 pt-6">
                  <h4 className="mb-4 font-semibold text-emerald-400">Published API pricing (USD per 1 million tokens)</h4>
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label htmlFor={`input-price-${workload.id}`} className="mb-2 block text-sm text-gray-300">Input price ($)</label>
                      <input id={`input-price-${workload.id}`} required type="number" min="0" step="any" value={workload.inputPrice} onChange={(e) => updateWorkload(workload.id, 'inputPrice', Number(e.target.value))} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white" />
                    </div>
                    <div>
                      <label htmlFor={`output-price-${workload.id}`} className="mb-2 block text-sm text-gray-300">Output price ($)</label>
                      <input id={`output-price-${workload.id}`} required type="number" min="0" step="any" value={workload.outputPrice} onChange={(e) => updateWorkload(workload.id, 'outputPrice', Number(e.target.value))} className="w-full rounded-xl border border-white/10 bg-black/30 p-4 text-white" />
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-gray-300">Enter standard published prices for the selected model. Verify them on the provider's official pricing page.</p>
                </div>

                <div className="mt-7 border-t border-white/10 pt-6">
                  <h4 className="mb-2 font-semibold text-emerald-400">Top 3 model candidates</h4>
                  <p className="mb-5 text-xs leading-6 text-gray-300">
                    Enter up to three alternative models and their published prices.
                    Incomplete or zero-price candidates are excluded from recommendations.
                  </p>

                  <div className="space-y-5">
                    {getCandidates(workload.id).map((candidate, candidateIndex) => (
                      <div key={candidateIndex} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                        <h5 className="mb-4 font-semibold text-white">Candidate {candidateIndex + 1}</h5>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <label htmlFor={`candidate-provider-${workload.id}-${candidateIndex}`} className="mb-2 block text-sm text-gray-300">Provider</label>
                            <select id={`candidate-provider-${workload.id}-${candidateIndex}`} value={candidate.provider} onChange={(e) => updateAlternative(workload.id, candidateIndex, 'provider', e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#101a17] p-3 text-white">
                              {providers.map((provider) => <option key={provider}>{provider}</option>)}
                            </select>
                          </div>

                          <div>
                            <label htmlFor={`candidate-model-${workload.id}-${candidateIndex}`} className="mb-2 block text-sm text-gray-300">Model name</label>
                            <input id={`candidate-model-${workload.id}-${candidateIndex}`} value={candidate.model} onChange={(e) => updateAlternative(workload.id, candidateIndex, 'model', e.target.value)} placeholder="Enter model name" className="w-full rounded-xl border border-white/10 bg-black/30 p-3 text-white" />
                          </div>

                          <div>
                            <label htmlFor={`candidate-input-price-${workload.id}-${candidateIndex}`} className="mb-2 block text-sm text-gray-300">Input price ($)</label>
                            <input id={`candidate-input-price-${workload.id}-${candidateIndex}`} type="number" min="0" step="any" value={candidate.inputPrice} onChange={(e) => updateAlternative(workload.id, candidateIndex, 'inputPrice', Number(e.target.value))} className="w-full rounded-xl border border-white/10 bg-black/30 p-3 text-white" />
                          </div>

                          <div>
                            <label htmlFor={`candidate-output-price-${workload.id}-${candidateIndex}`} className="mb-2 block text-sm text-gray-300">Output price ($)</label>
                            <input id={`candidate-output-price-${workload.id}-${candidateIndex}`} type="number" min="0" step="any" value={candidate.outputPrice} onChange={(e) => updateAlternative(workload.id, candidateIndex, 'outputPrice', Number(e.target.value))} className="w-full rounded-xl border border-white/10 bg-black/30 p-3 text-white" />
                          </div>
                        </div>

                        <label className="mt-4 flex items-center gap-3 text-sm text-gray-300">
                          <input
                            type="checkbox"
                            checked={candidate.qualityValidated}
                            onChange={(e) => updateAlternative(workload.id, candidateIndex, 'qualityValidated', e.target.checked)}
                            className="h-4 w-4 accent-emerald-400"
                          />
                          I have tested and validated this model's quality for this task.
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            <button type="button" onClick={addWorkload} className="w-full rounded-xl border border-dashed border-emerald-400/40 py-4 font-semibold text-emerald-400 hover:bg-emerald-400/5">
              + Add another workload
            </button>

            <button type="submit" className="w-full rounded-xl bg-emerald-400 px-6 py-4 font-bold text-black hover:bg-emerald-300">
              Calculate monthly cost <ChevronRight className="ml-1 inline" size={18} />
            </button>
          </form>

          {showResults && (
            <div className="mt-10 space-y-6" id="results">
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-7 text-center">
                <p className="text-sm text-gray-300">Current monthly AI spend</p>
                <h3 className="mt-2 text-3xl font-bold">{money(totalMonthlyCost)}</h3>
                <p className="mt-2 text-sm text-gray-300">Current annual spend: {money(totalMonthlyCost * 12)}</p>
              </div>

              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.06] p-7 text-center">
                <p className="text-sm text-emerald-300">Estimated optimized monthly spend</p>
                <h3 className="mt-3 text-4xl font-bold text-emerald-400">{money(totalOptimization.optimizedCost)}</h3>
                <p className="mt-2 text-sm text-gray-300">Estimated annual spend: {money(totalOptimization.optimizedCost * 12)}</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-black/30 p-5">
                  <p className="text-sm text-gray-300">Estimated monthly savings</p>
                  <p className="mt-2 text-2xl font-bold text-emerald-400">{money(totalOptimization.totalSavings)}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/30 p-5">
                  <p className="text-sm text-gray-300">Estimated annual savings</p>
                  <p className="mt-2 text-2xl font-bold text-emerald-400">{money(totalOptimization.totalSavings * 12)}</p>
                </div>
              </div>

              <h3 className="text-xl font-bold">Optimization breakdown</h3>

              <div className="rounded-xl border border-white/10 bg-black/30 p-5">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-gray-300">Caching savings</span>
                  <span className="font-semibold text-emerald-400">{money(totalOptimization.cacheSavings)}</span>
                </div>
                <div className="mt-4 flex justify-between gap-4 text-sm">
                  <span className="text-gray-300">Batch processing savings</span>
                  <span className="font-semibold text-emerald-400">{money(totalOptimization.batchSavings)}</span>
                </div>
                <div className="mt-4 flex justify-between gap-4 border-t border-white/10 pt-4">
                  <span className="font-semibold">Total estimated savings</span>
                  <span className="font-bold text-emerald-400">{money(totalOptimization.totalSavings)}</span>
                </div>
              </div>

              <h3 className="text-xl font-bold">Cost breakdown by workload</h3>

              {workloads.map((item, index) => {
                const current = calculateCost(item)
                const optimized = calculateOptimization(item)
                const candidates = getValidCandidates(item.id)

                const comparisons = candidates
                  .map((candidate) => ({
                    candidate,
                    comparison: compareModels(
                      item.requests,
                      item.inputTokens,
                      item.outputTokens,
                      item.inputPrice,
                      item.outputPrice,
                      candidate,
                    ),
                  }))
                  .sort(
                    (a, b) =>
                      a.comparison.alternativeMonthlyCost -
                      b.comparison.alternativeMonthlyCost,
                  )

                const routing = recommendModelRoute(
                  {
                    id: String(item.id),
                    provider: item.provider,
                    model: item.model,
                    requests: item.requests,
                    inputTokens: item.inputTokens,
                    outputTokens: item.outputTokens,
                    inputPrice: item.inputPrice,
                    outputPrice: item.outputPrice,
                    taskType: item.taskType,
                    qualityRequirement: item.qualityRequirement,
                  },
                  candidates.map((candidate) => ({
                    provider: candidate.provider,
                    model: candidate.model,
                    inputPrice: candidate.inputPrice,
                    outputPrice: candidate.outputPrice,
                    qualityValidated: candidate.qualityValidated === true,
                  })),
                )

                return (
                  <div key={item.id} className="rounded-xl border border-white/10 bg-black/30 p-5">
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-semibold">{index + 1}. {item.model}</p>
                        <p className="mt-1 text-sm text-gray-300">{item.provider}</p>
                      </div>
                      <p className="font-bold text-emerald-400">{money(current.totalCost)}</p>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-300">Input cost</p>
                        <p className="mt-1">{money(current.inputCost)}</p>
                      </div>
                      <div>
                        <p className="text-gray-300">Output cost</p>
                        <p className="mt-1">{money(current.outputCost)}</p>
                      </div>
                      <div>
                        <p className="text-gray-300">Caching savings</p>
                        <p className="mt-1 text-emerald-400">{money(optimized.cacheSavings)}</p>
                      </div>
                      <div>
                        <p className="text-gray-300">Batch savings</p>
                        <p className="mt-1 text-emerald-400">{money(optimized.batchSavings)}</p>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-white/10 pt-4 text-sm">
                      <div className="flex justify-between gap-3">
                        <span className="text-gray-300">Optimized monthly cost</span>
                        <span className="font-bold text-emerald-400">{money(optimized.optimizedCost)}</span>
                      </div>
                      <p className="mt-3 text-gray-300">Task: {item.taskType}</p>
                      <p className="text-gray-300">Quality requirement: {item.qualityRequirement}</p>
                      <p className="text-gray-300">Repeated-prefix share: {item.repeatedPrefixShare}%</p>
                      <p className="text-gray-300">Batch-eligible share: {item.batchEligibleShare}%</p>
                    </div>

                    <div className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5">
                      <h4 className="flex items-center gap-2 font-semibold text-emerald-300">
                        <Trophy size={18} /> Top 3 Model Recommendations
                      </h4>

                      {comparisons.length === 0 ? (
                        <p className="mt-3 text-sm text-gray-300">
                          Enter a model name and at least one non-zero published price to see recommendations.
                        </p>
                      ) : (
                        <div className="mt-4 space-y-3">
                          {comparisons.slice(0, 3).map((entry, rank) => (
                            <div key={`${entry.candidate.provider}-${entry.candidate.model}-${rank}`} className="rounded-lg border border-white/10 bg-black/30 p-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <p className="font-semibold">#{rank + 1} {entry.candidate.model}</p>
                                  <p className="mt-1 text-xs text-gray-300">{entry.candidate.provider}</p>
                                </div>
                                <p className="font-bold text-emerald-400">
                                  {money(entry.comparison.alternativeMonthlyCost)}/mo
                                </p>
                              </div>

                              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className={entry.candidate.qualityValidated ? 'text-emerald-400' : 'text-amber-300'}>
                                  {entry.candidate.qualityValidated
                                    ? 'Quality validated'
                                    : 'Quality not yet validated'}
                                </span>
                                <span className={entry.comparison.monthlySavings > 0 ? 'text-emerald-400' : 'text-gray-300'}>
                                  {entry.comparison.monthlySavings > 0
                                    ? `${money(entry.comparison.monthlySavings)} estimated monthly savings`
                                    : entry.comparison.monthlySavings < 0
                                      ? `${money(Math.abs(entry.comparison.monthlySavings))} more per month`
                                      : 'Same estimated monthly cost'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <p className="mt-4 text-xs leading-5 text-gray-300">
                        Ranked by estimated monthly price, not benchmark quality.
                        Quality validation is based on the checkbox you selected.
                        Verify prices and test the models on your actual workload.
                      </p>
                    </div>

                    <div className="mt-5 rounded-xl border border-sky-400/20 bg-sky-400/5 p-5">
                      <h4 className="flex items-center gap-2 font-semibold text-sky-300">
                        <Route size={18} /> Smart Model Routing
                      </h4>
                      <p className="mt-3 text-sm text-gray-300">Recommended model for this workload</p>
                      <p className="mt-1 font-semibold text-white">
                        {routing.selectedModel} ({routing.selectedProvider})
                      </p>

                      <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-300">Current monthly cost</p>
                          <p className="mt-1">{money(routing.currentMonthlyCost)}</p>
                        </div>
                        <div>
                          <p className="text-gray-300">Routed monthly cost</p>
                          <p className="mt-1">{money(routing.recommendedMonthlyCost)}</p>
                        </div>
                        <div>
                          <p className="text-gray-300">Monthly savings</p>
                          <p className="mt-1 text-emerald-400">{money(routing.monthlySavings)}</p>
                        </div>
                        <div>
                          <p className="text-gray-300">Annual savings</p>
                          <p className="mt-1 text-emerald-400">{money(routing.annualSavings)}</p>
                        </div>
                      </div>

                      <p className="mt-4 text-sm text-gray-300">{routing.recommendation}</p>
                      <p className="mt-2 text-xs leading-5 text-gray-300">
                        Routing selects the cheapest complete alternative marked as quality-validated.
                        It is a recommendation only and does not automatically move API traffic.
                      </p>
                    </div>
                  </div>
                )
              })}

              <p className="text-xs leading-6 text-gray-300">
                Estimates use the standard prices and discount assumptions you entered.
                Caching savings apply only to repeated input tokens. Batch savings apply
                to remaining eligible spend after caching, preventing double-counting.
                Model recommendations are ranked using entered prices and do not prove
                equivalent quality. Actual provider eligibility, rates, fees and quality
                must be verified.
              </p>
            </div>
          )}

          {saved && (
            <p className="mt-5 text-center text-sm text-emerald-400">
              <Check className="mr-1 inline" size={16} /> Workload details saved in this browser.
            </p>
          )}
        </div>
      </section>

      <footer id="about" className="border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm text-gray-300 md:flex-row">
          <p>© 2026 TokenPilot. Built for smarter AI spending.</p>
          <p>Understand costs. Optimize intelligently.</p>
        </div>
      </footer>
    </main>
  )
}

export default App
