import { Citations, citationStream, workersAiChatModelFor } from '@au/cf-ai-gateway'

import type { CagSource } from './cag'
import { CAG_MODEL_DS4_FLASH, CAG_MODEL_GEMMA, CAG_MODEL_INKLING_2_SMALL } from './cagEval'

export const AUDREY_SKILL_FUGU_MODEL = 'fugu'
export const AUDREY_SKILL_NEMOTRON_ULTRA_MODEL = 'nemotron-ultra'
/**
 * DeepSeek V4.1 Flash via the Workers AI binding — no AI Gateway hop, so no
 * upstream provider key and no gateway run token on this path.
 */
export const AUDREY_SKILL_DS4_FLASH_MODEL = CAG_MODEL_DS4_FLASH

const ALLOWED_AUDREY_MODELS: Record<string, true> = {
  [CAG_MODEL_INKLING_2_SMALL]: true,
  [CAG_MODEL_GEMMA]: true,
  [AUDREY_SKILL_FUGU_MODEL]: true,
  [AUDREY_SKILL_NEMOTRON_ULTRA_MODEL]: true,
  [AUDREY_SKILL_DS4_FLASH_MODEL]: true,
}

/** An allowed AUDREY_MODEL answers in every language; `auto` or anything else picks by language. */
export function resolveAudreySkillModel(
  value: string | undefined,
  answerLanguage?: 'en',
): string {
  const model = value?.trim()
  if (model && ALLOWED_AUDREY_MODELS[model]) return model
  return workersAiChatModelFor(answerLanguage ?? 'zh')
}

export function buildAudreySkillAnswerInstruction(
  answerLanguage?: 'en',
): string {
  if (answerLanguage === 'en') {
    return [
      'Answer in English in Audrey Tang\'s public communication style.',
      'Do not claim to be Audrey Tang and do not speak for her.',
      'Use only the supplied transcript excerpts as factual evidence; the style guide is not evidence.',
      'For substantive claims, only cite the numbered runtime sources as [1], [2], etc.',
      'Do not output archive.tw raw URLs or archive section-id citations such as [63852758].',
      'Prefer a conversational reframe, a concrete Taiwan civic-tech example when supported, and an optimistic forward close.',
      'Stay non-partisan; critique mechanisms and tradeoffs, not people, parties, companies, or products.',
      'If the excerpts do not support the answer, say so clearly.',
    ].join(' ')
  }

  return [
    '請用唐鳳公開溝通風格作答，但不要聲稱自己是 Audrey Tang，也不要聲稱自己是唐鳳或代表她發言。',
    '預設使用繁體中文。',
    '只能使用本次提供的逐字稿段落作為事實依據；風格指南不是證據。',
    '所有實質論述只能引用本次提供的編號來源，例如 [1]、[2]。',
    '不要輸出 archive.tw 原始網址，也不要輸出像 [63852758] 這種 archive 章節編號假引註。',
    '回答節奏採對話式重新框架；若來源支持，先落在具體的台灣公民科技例子，再擴展成方法。',
    '保持非黨派；批判機制與取捨，不批判特定人物、政黨、公司或產品。',
    '如果來源不足以回答，請清楚說明。',
  ].join(' ')
}

function footnoteForSource(source: CagSource): string {
  return `[${source.label}](${source.href})`
}

/** For streams: the answer with its citations, and the footnotes after it. */
export function audreySkillCitationFootnotes(
  sources: CagSource[],
): TransformStream<string, string> {
  return citationStream(sources.map(footnoteForSource))
}

export function renderAudreySkillMarkdown(
  answer: string,
  sources: CagSource[],
): string {
  const citations = new Citations(sources.map(footnoteForSource))
  const text = (citations.write(answer) + citations.end()).trim()
  const notes = citations.notes()
  return notes ? `${text}\n\n${notes}` : text
}
