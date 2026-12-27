// 文章编辑辅助工具：标签规范化与自动摘要
import { stripImageTokens } from './postImages'

// 去除首尾空格、过滤空标签并去重，保证自定义标签保存结果干净
export function normalizeTags(tags) {
  return Array.from(
    new Set(
      (tags ?? [])
        .map((tag) => String(tag).trim())
        .filter(Boolean),
    ),
  )
}

// 从正文中取第一段的第一句话，作为未填写摘要时的默认摘要
export function extractFirstSentence(content) {
  const text = stripImageTokens(content).replace(/\r\n/g, '\n').trim()
  if (!text) return ''

  const firstParagraph = text
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .find(Boolean)

  if (!firstParagraph) return ''

  const sentenceMatch = firstParagraph.match(/^.*?[。！？!?；;][”"’']?/)
  const sentence = (sentenceMatch?.[0] ?? firstParagraph).trim()

  return sentence.length > 200 ? `${sentence.slice(0, 199)}…` : sentence
}
