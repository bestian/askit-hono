import { WORKERS_AI_CHAT_MODEL, WORKERS_AI_CHINESE_CHAT_MODEL } from '@au/cf-ai-gateway'

export const CAG_MODEL_GEMMA = WORKERS_AI_CHAT_MODEL
export const CAG_MODEL_INKLING_2_SMALL = '@cf/thinkingmachines/inkling-2-small'
/** DeepSeek V4.1 Flash on the Workers AI binding. */
export const CAG_MODEL_DS4_FLASH = WORKERS_AI_CHINESE_CHAT_MODEL

export const CAG_EVAL_PASS_RATIO = 0.9

export type CagModelPricing = {
  inputPerMillionUsd: number
  outputPerMillionUsd: number
  /** Discounted prefix-cache input rate, when the platform publishes one. */
  cachedInputPerMillionUsd?: number
}

// Rates verified 2026-12-24 against developers.cloudflare.com/workers-ai/platform/pricing
// and baseten.co/library/nvidia-nemotron-ultra.
export const CAG_MODEL_PRICING: Record<string, CagModelPricing> = {
  [CAG_MODEL_GEMMA]: { inputPerMillionUsd: 0.10, outputPerMillionUsd: 0.30 },
  [CAG_MODEL_INKLING_2_SMALL]: {
    inputPerMillionUsd: 0.30,
    outputPerMillionUsd: 1.00,
    cachedInputPerMillionUsd: 0.10,
  },
  [CAG_MODEL_DS4_FLASH]: {
    inputPerMillionUsd: 0.30,
    outputPerMillionUsd: 1.20,
    cachedInputPerMillionUsd: 0.006,
  },
  'nemotron-ultra': {
    inputPerMillionUsd: 0.60,
    outputPerMillionUsd: 2.40,
    cachedInputPerMillionUsd: 0.12,
  },
}

/** Typical CAG request token profile used for /cag/status cost estimates. */
export const CAG_TYPICAL_INPUT_TOKENS = 4_500
export const CAG_TYPICAL_OUTPUT_TOKENS = 300

export const DEFAULT_MIN_ANSWER_CHARS = 80
export const DEFAULT_MIN_GROUNDING_SCORE = 0.08

export type CagEvalCase = {
  id: string
  question: string
  requireTraditionalChinese?: boolean
  minCitations?: number
  minAnswerChars?: number
  minGroundingScore?: number
}

export type CagDepthScore = {
  answerChars: number
  sentenceCount: number
  totalSourceChars: number
  avgSourceChars: number
  citedSourceChars: number
  groundingScore: number
  shallow: boolean
}

export type CagDepthThresholds = {
  minAnswerChars?: number
  minGroundingScore?: number
}

export const DEFAULT_CAG_EVAL_CASES: CagEvalCase[] = [
  {
    id: 'earth-god-incense',
    question: '用 #zh-tw 回答：地神香火如何',
    requireTraditionalChinese: true,
    minCitations: 1,
  },
  {
    id: 'digital-signature',
    question: '用 #zh-tw 回答：數位簽章是什麼',
    requireTraditionalChinese: true,
    minCitations: 1,
  },
  {
    id: 'open-source-policy',
    question: '用 #zh-tw 回答：開源軟體政策',
    requireTraditionalChinese: true,
    minCitations: 1,
  },
  {
    id: 'cybersecurity',
    question: '用 #zh-tw 回答：資通安全',
    requireTraditionalChinese: true,
    minCitations: 1,
  },
  {
    id: 'civic-participation',
    question: '用 #zh-tw 回答：公民參與',
    requireTraditionalChinese: true,
    minCitations: 1,
  },
  {
    id: 'open-data-en',
    question: 'What did Audrey Tang say about open government data?',
    minCitations: 1,
  },
  {
    id: 'misinformation',
    question: '用 #zh-tw 回答：假訊息防治',
    requireTraditionalChinese: true,
    minCitations: 1,
  },
  {
    id: 'ai-governance',
    question: '用 #zh-tw 回答：AI 治理',
    requireTraditionalChinese: true,
    minCitations: 1,
  },
]

export const DEFAULT_AUDREY_EVAL_CASES: CagEvalCase[] = [
  {
    id: 'au-ren-ai-zh',
    question: '用 #zh-tw 回答：什麼是仁工智慧？',
    requireTraditionalChinese: true,
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-digital-democracy-reframe-zh',
    question: '用 #zh-tw 回答：什麼是數位民主？請用重新框架的方式回答。',
    requireTraditionalChinese: true,
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-plurality-zh',
    question: '用 #zh-tw 回答：多元宇宙是什麼？',
    requireTraditionalChinese: true,
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-broad-listening-zh',
    question: '用 #zh-tw 回答：什麼是 broad listening？',
    requireTraditionalChinese: true,
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-rough-consensus-zh',
    question: '用 #zh-tw 回答：rough consensus 如何用在民主審議？',
    requireTraditionalChinese: true,
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-vtaiwan-zh',
    question: '用 #zh-tw 回答：vTaiwan 解決了什麼問題？',
    requireTraditionalChinese: true,
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-join-zh',
    question: '用 #zh-tw 回答：Join.gov.tw 的機制是什麼？',
    requireTraditionalChinese: true,
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-mask-map-zh',
    question: '用 #zh-tw 回答：口罩地圖在疫情中代表什麼？',
    requireTraditionalChinese: true,
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-humor-over-rumor-zh',
    question: '用 #zh-tw 回答：什麼是以幽默勝謠言？',
    requireTraditionalChinese: true,
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-alignment-assemblies-zh',
    question: '用 #zh-tw 回答：對齊大會如何幫助 AI 治理？',
    requireTraditionalChinese: true,
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-open-government-zh',
    question: '用 #zh-tw 回答：開放政府和激進透明如何互相支持？',
    requireTraditionalChinese: true,
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-broad-listening-en',
    question: 'What is broad listening?',
    minCitations: 1,
    minAnswerChars: 120,
  },
  {
    id: 'au-plurality-en',
    question: 'What does Audrey Tang mean by Plurality?',
    minCitations: 1,
    minAnswerChars: 120,
  },
]

export type CagEvalScore = {
  passed: boolean
  checks: {
    hasContent: boolean
    hasCitations: boolean
    validCitationIndexes: boolean
    minCitationsMet: boolean
    traditionalChinese: boolean
  }
  citedIndexes: number[]
}

const CITATION_PATTERN = /\[(\^?)(\d{1,2}(?:\s*,\s*\d{1,2})*)\]/g

/** Simplified-only forms that rarely appear in intentional zh-TW answers. */
const SIMPLIFIED_MARKERS = /[国发]/u

export function extractCitationIndexes(answer: string): number[] {
  const indexes = new Set<number>()
  for (const match of answer.matchAll(CITATION_PATTERN)) {
    for (const part of match[2].split(',')) {
      const index = Number(part.trim())
      if (Number.isInteger(index) && index > 0) indexes.add(index)
    }
  }
  return [...indexes].sort((a, b) => a - b)
}

export function looksTraditionalChinese(text: string): boolean {
  if (!/\p{Script=Han}/u.test(text)) return false
  return !SIMPLIFIED_MARKERS.test(text)
}

export function scoreCagAnswer(
  answer: string,
  sourceCount: number,
  options?: {
    requireTraditionalChinese?: boolean
    minCitations?: number
  },
): CagEvalScore {
  const trimmed = answer.trim()
  const citedIndexes = extractCitationIndexes(answer)
  const minCitations = Math.max(1, options?.minCitations ?? 1)

  const looksLikeJson = trimmed.startsWith('{') && trimmed.includes('"choices"')
  const hasContent = trimmed.length > 20 && !looksLikeJson
  const hasCitations = citedIndexes.length > 0
  const validCitationIndexes = citedIndexes.every(
    (index) => index >= 1 && index <= sourceCount,
  )
  const minCitationsMet = citedIndexes.length >= minCitations
  const traditionalChinese = options?.requireTraditionalChinese
    ? looksTraditionalChinese(trimmed)
    : true

  const checks = {
    hasContent,
    hasCitations,
    validCitationIndexes,
    minCitationsMet,
    traditionalChinese,
  }

  const passed = Object.values(checks).every(Boolean)
  return { passed, checks, citedIndexes }
}

export function estimateCagRequestCostUsd(
  model: string,
  inputTokens = CAG_TYPICAL_INPUT_TOKENS,
  outputTokens = CAG_TYPICAL_OUTPUT_TOKENS,
): number | null {
  const pricing = CAG_MODEL_PRICING[model]
  if (!pricing) return null
  const inputCost = (inputTokens / 1_000_000) * pricing.inputPerMillionUsd
  const outputCost = (outputTokens / 1_000_000) * pricing.outputPerMillionUsd
  return inputCost + outputCost
}

export function evalPassRatio(passed: number, total: number): number {
  if (total === 0) return 0
  return passed / total
}

export function evalMeetsThreshold(passed: number, total: number): boolean {
  return evalPassRatio(passed, total) >= CAG_EVAL_PASS_RATIO
}

function stripCitationMarkers(answer: string): string {
  return answer.replace(/\[\^?\d{1,2}(?:\s*,\s*\d{1,2})*\]/g, '')
}

function characterBigrams(text: string): string[] {
  const normalized = text.replace(/\s+/g, '')
  if (normalized.length < 2) return []
  const bigrams: string[] = []
  for (let i = 0; i < normalized.length - 1; i += 1) {
    bigrams.push(normalized.slice(i, i + 2))
  }
  return bigrams
}

export function countSentences(text: string): number {
  const matches = text.match(/[。！？.!?…]+/gu)
  return matches?.length ?? (text.trim() === '' ? 0 : 1)
}

export function groundingScoreForAnswer(
  answer: string,
  sources: string[],
): number {
  const bigrams = characterBigrams(stripCitationMarkers(answer))
  if (bigrams.length === 0) return 0
  const haystack = sources
    .map((source) => source.replace(/\s+/g, ''))
    .join('')
  if (haystack === '') return 0

  let hits = 0
  for (const bigram of bigrams) {
    if (haystack.includes(bigram)) hits += 1
  }
  return hits / bigrams.length
}

export function sourceCharStats(
  sources: Array<{ content: string }>,
  citedIndexes: number[] = sources.map((_, index) => index + 1),
): { totalSourceChars: number; avgSourceChars: number; citedSourceChars: number } {
  const totalSourceChars = sources.reduce((sum, source) => sum + source.content.length, 0)
  const citedSources = citedIndexes
    .map((index) => sources[index - 1])
    .filter((source): source is { content: string } => Boolean(source))
  const citedSourceChars = citedSources.reduce((sum, source) => sum + source.content.length, 0)
  const avgSourceChars = sources.length > 0
    ? Math.round(totalSourceChars / sources.length)
    : 0
  return { totalSourceChars, avgSourceChars, citedSourceChars }
}

export function isShallowAnswer(
  binaryPassed: boolean,
  depth: Pick<CagDepthScore, 'answerChars' | 'groundingScore'>,
  thresholds?: CagDepthThresholds,
): boolean {
  if (!binaryPassed) return false
  const minAnswerChars = thresholds?.minAnswerChars ?? DEFAULT_MIN_ANSWER_CHARS
  const minGroundingScore = thresholds?.minGroundingScore ?? DEFAULT_MIN_GROUNDING_SCORE
  return depth.answerChars < minAnswerChars || depth.groundingScore < minGroundingScore
}

export function scoreCagDepth(
  answer: string,
  sources: Array<{ content: string }>,
  citedIndexes: number[],
  options?: {
    binaryPassed?: boolean
    minAnswerChars?: number
    minGroundingScore?: number
  },
): CagDepthScore {
  const trimmed = answer.trim()
  const citedTexts = citedIndexes
    .map((index) => sources[index - 1]?.content)
    .filter((content): content is string => typeof content === 'string')
  const stats = sourceCharStats(sources, citedIndexes)
  const depth = {
    answerChars: trimmed.length,
    sentenceCount: countSentences(trimmed),
    totalSourceChars: stats.totalSourceChars,
    avgSourceChars: stats.avgSourceChars,
    citedSourceChars: stats.citedSourceChars,
    groundingScore: groundingScoreForAnswer(trimmed, citedTexts),
    shallow: false,
  }
  depth.shallow = isShallowAnswer(
    options?.binaryPassed ?? true,
    depth,
    {
      minAnswerChars: options?.minAnswerChars,
      minGroundingScore: options?.minGroundingScore,
    },
  )
  return depth
}
