import type { Act } from '../types'
import type { Text } from './tongue'

const LABEL_LENGTH = 24

export function clean(text: string, length: number): string {
  const line = text.replace(/[\p{C}\s]+/gu, ' ').trim()
  const letters = [...line]

  return letters.length > length ? `${letters.slice(0, length - 1).join('').trimEnd()}…` : line
}

const textOf = (value: unknown) => (typeof value === 'string' ? value : '')
const fileOf = (path: unknown) => textOf(path).split(/[\\/]/).pop() || 'file'

function programOf(command: string): string {
  const word = command.trim().split(/\s+/)[0] ?? ''

  return /^[\w.\-/\\:]+$/.test(word) ? fileOf(word) : 'chạy lệnh' satisfies Text
}

function actOf(tool: string, input: Record<string, unknown>): Act {
  switch (tool) {
    case 'Edit':
    case 'Write':
      return { icon: 'type', label: fileOf(input.file_path) }
    case 'NotebookEdit':
      return { icon: 'type', label: fileOf(input.notebook_path) }
    case 'Read':
      return { icon: 'read', label: fileOf(input.file_path) }
    case 'Grep':
    case 'Glob':
      return { icon: 'search', label: 'tìm code' satisfies Text }
    case 'WebSearch':
    case 'WebFetch':
      return { icon: 'search', label: 'tìm web' satisfies Text }
    case 'ToolSearch':
      return { icon: 'search', label: 'tìm công cụ' satisfies Text }
    case 'Bash':
    case 'PowerShell':
    case 'Monitor':
      return { icon: 'run', label: textOf(input.description) || programOf(textOf(input.command)) }
    case 'Agent':
      return { icon: 'type', label: 'giao việc' satisfies Text }
    case 'SendMessage':
    case 'SubagentHandback':
      return { icon: 'type', label: 'nhắn tin' satisfies Text }
    case 'Skill':
      return { icon: 'read', label: 'đọc skill' satisfies Text }
    default:
      return { icon: 'type', label: tool.replace(/^mcp__.*?__/, '').replaceAll('_', ' ') }
  }
}

export function describeCall(tool: string, input: Record<string, unknown>): Act | null {
  if (tool.startsWith('mcp__ccd_')) return null
  const act = actOf(tool, input)

  return { ...act, label: clean(act.label, LABEL_LENGTH) }
}

const wholePath = (path: string, folder: string) => (/^([a-z]:)?[\\/]/i.test(path) ? path : `${folder}/${path.replace(/^\.[\\/]/, '')}`).replaceAll('\\', '/')

// Only to ask for a file on another computer would already greet that computer.
const isFar = (path: string) => /^[\\/]{2}/.test(path)

// The files that Claude sends to the person with this call, as whole paths.
export function sentFiles(tool: string, input: Record<string, unknown>, folder: string): string[] {
  if (tool !== 'SendUserFile' || !Array.isArray(input.files)) return []

  return input.files.filter((path): path is string => typeof path === 'string' && path !== '' && !isFar(path)).map(path => wholePath(path, folder))
}

const LINK = /\]\((?:<([^<>\n]+)>|((?:[^()\n]|\([^()\n]*\))+))\)/g
const ELSEWHERE = /^([a-z][a-z\d+.-]+:|#)/i
const PLACE_IN_CODE = /(:\d+(-\d+)?|#L\d+.*)$/

function decoded(path: string): string {
  try {
    return decodeURIComponent(path)
  } catch {
    return path
  }
}

// The files that an answer links to, as whole paths. A link to a line points at code; it hands nothing over.
export function linkedFiles(answer: string, folder: string): string[] {
  const links = [...answer.matchAll(LINK)].map(([, marked, plain]) => marked ?? plain ?? '')
  const files = links.filter(link => !ELSEWHERE.test(link) && !PLACE_IN_CODE.test(link) && !isFar(decoded(link)))

  return [...new Set(files.map(link => wholePath(decoded(link), folder)))]
}
