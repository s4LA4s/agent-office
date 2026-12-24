import { EN } from './english'

// Every text stands in Vietnamese where it is used, and once more in English in english.ts. A text that is missing there does not compile.
export type Text = keyof typeof EN
export type Tongue = 'vi' | 'en'
let tongue: Tongue = 'vi'
export const setTongue = (next: Tongue) => void (tongue = next)
export const spoken = () => tongue

// {name} stands for a value, and {n|one|many} for a word that goes with a number.
function filled(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)(?:\|([^|{}]*)\|([^|{}]*))?\}/g, (_, name: string, one?: string, many?: string) => (one === undefined || many === undefined ? String(values[name] ?? '') : values[name] === 1 ? one : many))
}
export const tr = (text: Text, values: Record<string, string | number> = {}): string => filled(tongue === 'en' ? EN[text] : text, values)

// For words that can be ours or somebody else's, as the name of a file.
export const trIfOurs = (text: string): string => (tongue === 'en' && Object.hasOwn(EN, text) ? EN[text as Text] : text)
